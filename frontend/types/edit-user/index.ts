import z from "zod";

export const EditBioFormSchema=z.object({
bio:z.string().min(5,"Bio must be at least 5 character long")
})
export type EditBioFormType=z.infer<typeof EditBioFormSchema>