import { Prisma } from "../../generated/prisma/client.js";
import { PropertyStatus, RentalStatus, Role } from "../../generated/prisma/enums.js";
import { prisma } from "../../lib/prisma.js";
import ApiError from "../../utils/ApiError.js";

interface ICreateRentalRequestPayload {
  propertyId: string;
  startDate: string | Date;
  endDate: string | Date;
  message?: string;
}

const createRentalRequest=async(tenantId:string, payload: ICreateRentalRequestPayload)=>{
  const startDate=new Date(payload.startDate);
  const endDate=new Date(payload.endDate);

  if(Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime()) || endDate <= startDate){
    throw new ApiError(400, "Valid startDate and endDate (endDate > startDate) are required");
  }

  const property = await prisma.property.findUnique({
    where: { id: payload.propertyId },
  });

  if (!property) {
    throw new ApiError(404, "Property not found");
  }

  if (property.status !== PropertyStatus.AVAILABLE) {
    throw new ApiError(400, "Property is not available for rent");
  }

  if (property.landlordId === tenantId) {
    throw new ApiError(400, "Landlord cannot request their own property");
  }

  const duplicatePending = await prisma.rentalRequest.findFirst({
    where: {
      tenantId,
      propertyId: payload.propertyId,
      status: RentalStatus.PENDING,
    },
  });

  if (duplicatePending) {
    throw new ApiError(409, "You already have a pending request for this property");
  }

  return prisma.rentalRequest.create({
    data:{
        tenantId,
        propertyId: payload.propertyId,
        startDate,
        endDate,
        message: payload.message?.trim() || null,
        status: RentalStatus.PENDING,
        },
      include: {
      property: {
        select: { id: true, title: true, city: true, rent: true, landlordId: true },
      },
      tenant: {
        select: { id: true, name: true, email: true, phone: true },
      },
    },
  })

}

const getMyRentalRequests=async(userId:string, role: string)=>{
const where: Prisma.RentalRequestWhereInput =
    role === "LANDLORD"
      ? { property: { landlordId: userId } }
      : role === "ADMIN"
      ? {}
      : { tenantId: userId };

      return prisma.rentalRequest.findMany({
        where,
        orderBy:{ createdAt:"desc"},
        include:{
          property:{
            select: { id: true, title: true, city: true, rent: true, status: true, landlordId: true },
          },
          tenant:{
            select:{id:true, name: true, email: true, phone: true}
          }
        }
      })
};

const updateRentalStatus= async(
  id:string,
  userId: string,
  role:Role,
  nextStatus: RentalStatus
)=>{
  const request = await prisma.rentalRequest.findUnique({
    where:{id},
    include:{property:true}
  });

  if(!request){
    throw new ApiError(404,"Rental request not found")
  }
  
  const isTenant = request.tenantId === userId;
  const isLandlord = request.property.landlordId === userId;
  const isAdmin = role === "ADMIN";

  if (!isTenant && !isLandlord && !isAdmin) {
    throw new ApiError(403, "Forbidden");
  }

  if (nextStatus === RentalStatus.CANCELLED && !isTenant && !isAdmin) {
    throw new ApiError(403, "Only tenant can cancel a rental request");
  }

  if (
    (nextStatus === RentalStatus.APPROVED ||
      nextStatus === RentalStatus.REJECTED ||
      nextStatus === RentalStatus.ACTIVE ||
      nextStatus === RentalStatus.COMPLETED) &&
    !isLandlord &&
    !isAdmin
  ) {
    throw new ApiError(403, "Only property landlord or admin can update this status");
  }


  return prisma.$transaction(async(tx)=>{
    const updated=await tx.rentalRequest.update({
      where:{id},
      data:{status: nextStatus},
    });

    if(nextStatus === RentalStatus.ACTIVE){
      await tx.property.update({
        where: {id: request.propertyId},
        data: {state: PropertyStatus.RENTED}
      });
    }else if(nextStatus === RentalStatus.COMPLETED || nextStatus === RentalStatus.CANCELLED){
      await tx.property.updateMany({
        where:{id:request.propertyId, status: PropertyStatus.RENTED},
        data:{state: PropertyStatus.AVAILABLE}
      })
    }

    return updated;
  });
}

export const RentalRequestService={
  createRentalRequest,
  getMyRentalRequests,
  updateRentalStatus
}