import { Prisma, PropertyStatus } from "../../generated/prisma/client.js";
import { prisma } from "../../lib/prisma.js";
import ApiError from "../../utils/ApiError.js";
import { ICreateProperPayload, IPropertyFilterQuery } from "./property.interface.js";

const createProperty=async(landlordId: string, payload:ICreateProperPayload)=>{
    const category=await prisma.category.findUnique({
        where: {id:payload.categoryId},
    });

    if(!category || !category.isActive){
        throw new ApiError(404, "Active category not found");
    }

    return prisma.property.create({
    data:{
      title: payload.title.trim(),
      description: payload.description.trim(),
      rent: new Prisma.Decimal(payload.rent),
      address: payload.address.trim(),
      city: payload.city.trim(),
      state: payload.state?.trim() || null,
      country: payload.country?.trim() || "Bangladesh",
      bedrooms: Number(payload.bedrooms),
      bathrooms: Number(payload.bathrooms),
      areaSqft: Number(payload.areaSqft),
      amenities: payload.amenities ?? [],
      images: payload.image ?? [],
      status: payload.status ?? PropertyStatus.AVAILABLE,
      landlordId,
      categoryId: payload.categoryId,
    },
    include: {
      category: {
        select: { id: true, name: true, slug: true },
      },
      landlord: {
        select: { id: true, name: true, email: true, phone: true },
      },
        }
    })

};


const getAllProperties=async (query: IPropertyFilterQuery)=>{
    const page=Math.max(1,Number(query.page) || 1);
    const limit=Math.min(50,Math.max(1,Number(query.limit) || 10));
    const skip=(page-1)*limit;

    const where: Prisma.PropertyWhereInput={}

    if(query.search?.trim()){
        const term= query.search.trim();
        where.OR=[
            {title:{contains:term,mode:"insensitive"}},
            {description:{contains:term, mode:"insensitive"}},
            {address:{contains:term, mode:"insensitive"}},
            {city:{contains:term, mode:"insensitive"}}
        ];
    }

    if(query.city?.trim()){
        where.city={equals: query.city.trim(), mode: "insensitive"};
    }

    if(query.categoryId?.trim()){
        where.categoryId=query.categoryId.trim();
    }

    if (query.status) {
    where.status = query.status;
  }

  if (query.landlordId?.trim()) {
    where.landlordId = query.landlordId.trim();
  }

  if(query.bedrooms !== undefined && query.bedrooms !==""){
    where.bedrooms=Number(query.bedrooms)
  }

  if(query.minRent || query.maxRent){
    where.rent={};
    if(query.minRent){
        where.rent.gte=new Prisma.Decimal(query.minRent)
    }

    if(query.maxRent){
        where.rent.lte=new Prisma.Decimal(query.maxRent)
    }
  }

  const allowedShortFields=new Set(["createdAt","rent","areaSqft"]);
  const sortField=query.sortBy && allowedShortFields.has(query.sortBy)? query.sortBy : "createdAt";
  const sortDirection: Prisma.SortOrder= query.sortOrder=== "asc"?"asc":"desc";

  const [data,total]= await Promise.all([
    prisma.property.findMany({
        where,
        skip,
        take: limit,
        orderBy:{[sortField]: sortDirection},
        include:{
            category:{
                select:{id:true, name:true, slug: true}
            }
        }
    }),
    prisma.property.count({where})
  ]);

  return{
    meta:{
        page,
        limit,
        total,
        totalPages: Math.ceil(total/limit)
    },
    data
  }

}

const getSingleProperty=async(id:string)=>{
    const property=await prisma.property.findUnique({
        where:{id},
        include:{
            category:true,
            landlord: {
        select: { id: true, name: true, email: true, phone: true, profileImage: true },
      },
      reviews: {
        orderBy: { createdAt: "desc" },
        include: {
          tenant: {
            select: { id: true, name: true, profileImage: true },
          },
        },
       }
    }
    });

    if(!property){
        throw new ApiError(404, "Property not found");
    }

    return property;
}

const updateProperty=async( id:string, userID:string, userRole:string, payload:Partial<ICreateProperPayload>)=>{
    const existing=await prisma.property.findUnique({where:{id}});

    if(!existing){
        throw new ApiError(404, "Property not found");
    }

    if(userRole !== "ADMIN" && existing.landlordId !== userID){
        throw new ApiError(403, "You are not allowed to update this property");
    }

    if(payload.categoryId){
        const category= await prisma.category.findUnique({where:{id:payload.categoryId}})
        if(!category || !category.isActive){
            throw new ApiError(404, "Active category not found");
        }
    }

    const updateData: Prisma.PropertyUpdateInput={};
    if(payload.title!==undefined) updateData.title=payload.title.trim();
    if(payload.description !==undefined) updateData.description=payload.description?.trim();
    if (payload.rent !== undefined) updateData.rent = new Prisma.Decimal(payload.rent);
    if (payload.address !== undefined) updateData.address = payload.address.trim();
    if (payload.city !== undefined) updateData.city = payload.city.trim();
    if (payload.state !== undefined) updateData.state = payload.state?.trim() || null;
    if (payload.country !== undefined) updateData.country = payload.country.trim();
    if (payload.bedrooms !== undefined) updateData.bedrooms = Number(payload.bedrooms);
    if (payload.bathrooms !== undefined) updateData.bathrooms = Number(payload.bathrooms);
    if (payload.areaSqft !== undefined) updateData.areaSqft = Number(payload.areaSqft);
    if (payload.amenities !== undefined) updateData.amenities = payload.amenities;
    if (payload.image !== undefined) updateData.images = payload.image;
    if (payload.status !== undefined) updateData.status = payload.status;
    if(payload.categoryId!==undefined) updateData.category= {connect:{id:payload.categoryId}};

    return prisma.property.update({
        where:{id},
        data:updateData,
        include:{
            category:{
                select:{id:true, name:true, slug:true}
            }
        }
    })
}

const deleteProperty= async(id: string, userId: string, userRole: string)=>{
    const existing=await prisma.property.findUnique({where:{id}});
    if(!existing){
        throw new ApiError(404,"Property not found");
    }

   if (userRole !== "ADMIN" && existing.landlordId !== userId) {
    throw new ApiError(403, "You are not allowed to delete this property");
  }

  return prisma.property.delete({ where: { id } });
}

export const PropertyService={
    createProperty,
    getAllProperties,
    getSingleProperty,
    updateProperty,
    deleteProperty
}