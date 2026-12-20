import tags from 'src/mocks/tags'
import type { TagKeys, TagType } from 'types/tags'

export const getTags = (keys: TagKeys[]): TagType[] => keys.map((key) => tags[key])
