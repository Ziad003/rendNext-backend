import { prisma } from "../../lib/prisma.js";
import ApiError from "../../utils/ApiError.js"

const toSlug=(text:string)=>
    text
        .toLocaleLowerCase()
        .trim()
        .replace(/[^a-z0-9\s-]/g, "")
        .replace(/\s+/g, "-")
        .replace(/-+/g, "-");

const createCategory=async(payload:{name:string; slug?: string; description?:string; isActive:boolean;})=>{
const trimmedName=payload.name?.trim()
if(!trimmedName){
    throw new ApiError(400, "Category name is required");
}

const finalSlug=payload.slug?.trim()
? toSlug(payload.slug): toSlug(trimmedName);

if(!finalSlug){
    throw new ApiError(400, "Valid category slug is required");
}

const existing=await prisma.category.findFirst({
    where:{
        OR:[
            {name:{equals:trimmedName,mode:"insensitive"}},
            {slug:{equals:finalSlug, mode: "insensitive"}}
        ],
    }
});

if(existing){
    throw new ApiError(409, "Category with this name or slug already exists");
}

return prisma.category.create({
    data:{
        name:trimmedName,
        slug: finalSlug,
        description: payload.description?.trim() || null,
        isActive:payload.isActive?? true
    }
});
}
const getAllCategories=async()=>{
    return prisma.category.findMany({
        orderBy:{
            createdAt:"desc"
        }
    })
};

const deleteCategory= async (id: string)=>{
    if(!id?.trim()){
        throw new ApiError(400,"Category id is required");
    }

    const category=await prisma.category.findUnique({
        where:{id}
    });

    if(!category){
        throw new ApiError(404, "Category not found");
    }

    return prisma.category.delete({
        where:{id}
    })
}



export const CategoryService={
    createCategory,
    getAllCategories,
    deleteCategory
}
