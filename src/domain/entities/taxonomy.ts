import type { CategoryId, TagId } from "@/domain/types/ids";

export interface Tag {
  id: TagId;
  name: string;
  createdAt: string;
}

export interface Category {
  id: CategoryId;
  name: string;
  slug: string;
  createdAt: string;
}
