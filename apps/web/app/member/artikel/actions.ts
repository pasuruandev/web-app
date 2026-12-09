"use server"

import { revalidatePath } from "next/cache"

import { getMember } from "@/lib/dal"
import {
  createMyArticle,
  deleteMyArticle,
  fetchMyArticles,
  updateMyArticle,
  type MemberArticle,
  type MemberArticleActionResult,
  type MemberArticlesPayload,
  type SaveMemberArticleInput,
} from "@/lib/member-articles"

export async function getMemberArticles(): Promise<MemberArticlesPayload | null> {
  const member = await getMember()
  if (!member) return null
  return fetchMyArticles()
}

export async function submitMemberArticle(
  input: SaveMemberArticleInput
): Promise<MemberArticleActionResult<MemberArticle>> {
  const result = await createMyArticle(input)
  if (result.status === "success") {
    revalidatePath("/member/artikel")
    revalidatePath("/artikel")
  }
  return result
}

export async function editMemberArticle(
  id: number,
  input: SaveMemberArticleInput
): Promise<MemberArticleActionResult<MemberArticle>> {
  const result = await updateMyArticle(id, input)
  if (result.status === "success") {
    revalidatePath("/member/artikel")
    revalidatePath("/artikel")
  }
  return result
}

export async function removeMemberArticle(
  id: number
): Promise<MemberArticleActionResult> {
  const result = await deleteMyArticle(id)
  if (result.status === "success") {
    revalidatePath("/member/artikel")
    revalidatePath("/artikel")
  }
  return result
}
