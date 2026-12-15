import { BadRequestException } from '@nestjs/common'
import { ContentSection } from '@prisma/client'

type JsonObject = Record<string, unknown>

const isObject = (value: unknown): value is JsonObject =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const isString = (value: unknown) => typeof value === 'string'
const isStringArray = (value: unknown) =>
  Array.isArray(value) && value.every(isString)

function checkStringFields(data: JsonObject, fields: string[]) {
  for (const field of fields) {
    if (field in data && !isString(data[field])) {
      throw new BadRequestException(`"${field}" must be a string.`)
    }
  }
}

function checkArrayFields(data: JsonObject, fields: string[]) {
  for (const field of fields) {
    if (field in data && !Array.isArray(data[field])) {
      throw new BadRequestException(`"${field}" must be an array.`)
    }
  }
}

function checkUrlFields(data: JsonObject, fields: string[]) {
  for (const field of fields) {
    const value = data[field]
    if (value === undefined || value === null || value === '') continue
    if (!isString(value)) {
      throw new BadRequestException(`"${field}" must be a valid HTTP(S) URL.`)
    }
    let url: URL
    try {
      url = new URL(value)
    } catch {
      throw new BadRequestException(`"${field}" must be a valid HTTP(S) URL.`)
    }
    if (!['http:', 'https:'].includes(url.protocol)) {
      throw new BadRequestException(`"${field}" must be a valid HTTP(S) URL.`)
    }
  }
}

function checkStringObjectArray(data: JsonObject, field: string, required: string[], optional: string[] = []) {
  const value = data[field]
  if (value === undefined) return
  if (!Array.isArray(value)) throw new BadRequestException(`"${field}" must be an array.`)
  value.forEach((item, index) => {
    if (!isObject(item)) throw new BadRequestException(`"${field}[${index}] must be an object.`)
    for (const key of required) {
      if (!isString(item[key]) || !(item[key] as string).trim()) {
        throw new BadRequestException(`"${field}[${index}].${key}" is required and must be a non-empty string.`)
      }
    }
    for (const key of optional) {
      if (key in item && !isString(item[key])) {
        throw new BadRequestException(`"${field}[${index}].${key}" must be a string.`)
      }
    }
  })
}

function checkDateFields(data: JsonObject, fields: string[]) {
  for (const field of fields) {
    const value = data[field]
    if (value === undefined || value === null || value === '') continue
    if (!isString(value) || Number.isNaN(Date.parse(value))) {
      throw new BadRequestException(`"${field}" must be a valid date string.`)
    }
  }
}

/**
 * Validates known fields for each portfolio section while allowing additional
 * JSON keys so the content model can evolve without breaking older records.
 * All fields are optional at this layer; the CMS can save incomplete drafts.
 */
export function validateSectionData(section: ContentSection, value: unknown): asserts value is JsonObject {
  if (!isObject(value)) {
    throw new BadRequestException('Content data must be a JSON object.')
  }

  switch (section) {
    case ContentSection.profile:
      checkStringFields(value, ['name', 'fullName', 'headline', 'role', 'summary', 'bio', 'about', 'location', 'email', 'phone', 'intro', 'introTitle', 'introHighlight', 'availability'])
      checkUrlFields(value, ['website', 'avatarUrl', 'resumeUrl'])
      break

    case ContentSection.education:
      checkStringFields(value, ['institution', 'qualification', 'degree', 'field', 'course', 'description', 'location', 'startDate', 'endDate', 'grade', 'status'])
      checkDateFields(value, ['startDate', 'endDate'])
      break

    case ContentSection.experience:
    case ContentSection.leadership:
      checkStringFields(value, ['position', 'title', 'role', 'organisation', 'organization', 'company', 'category', 'type', 'description', 'startDate', 'endDate', 'location'])
      checkDateFields(value, ['startDate', 'endDate'])
      break

    case ContentSection.projects:
      checkStringFields(value, ['name', 'title', 'category', 'description', 'status', 'url', 'repositoryUrl', 'demoUrl', 'imageUrl'])
      checkArrayFields(value, ['stack', 'technologies', 'links', 'features'])
      for (const field of ['stack', 'technologies', 'features']) {
        if (field in value && !isStringArray(value[field])) {
          throw new BadRequestException(`"${field}" must contain only strings.`)
        }
      }
      checkUrlFields(value, ['url', 'repositoryUrl', 'demoUrl', 'imageUrl'])
      break

    case ContentSection.skills:
      checkStringFields(value, ['title', 'name', 'description', 'category'])
      checkStringArrayOrNested(value, 'skills')
      checkStringObjectArray(value, 'groups', ['title'], ['description'])
      break

    case ContentSection.expertise:
      checkStringFields(value, ['title', 'name', 'description', 'intro'])
      checkStringObjectArray(value, 'disciplines', ['title', 'description'])
      checkStringObjectArray(value, 'items', ['title', 'description'])
      break

    case ContentSection.research:
      checkStringFields(value, ['title', 'heading', 'description', 'intro', 'note'])
      checkStringArrayOrNested(value, 'interests')
      checkStringObjectArray(value, 'publications', ['title'], ['authors', 'venue', 'date', 'abstract', 'url'])
      checkUrlFields(value, ['url'])
      break

    case ContentSection.certifications:
      checkStringFields(value, ['name', 'title', 'issuer', 'issuingOrganisation', 'issueDate', 'expiryDate', 'credentialId', 'credentialUrl', 'description'])
      checkDateFields(value, ['issueDate', 'expiryDate'])
      checkUrlFields(value, ['credentialUrl', 'url'])
      break

    case ContentSection.achievements:
      checkStringFields(value, ['title', 'name', 'organisation', 'organization', 'description', 'date', 'category', 'evidenceUrl'])
      checkDateFields(value, ['date'])
      checkUrlFields(value, ['evidenceUrl', 'url'])
      break

    case ContentSection.social:
      checkStringFields(value, ['platform', 'name', 'label', 'url', 'username'])
      checkUrlFields(value, ['url'])
      break
  }
}

function checkStringArrayOrNested(data: JsonObject, field: string) {
  const value = data[field]
  if (value === undefined) return
  if (isStringArray(value)) return
  if (!Array.isArray(value)) throw new BadRequestException(`"${field}" must be an array.`)
  value.forEach((item, index) => {
    if (!isObject(item)) throw new BadRequestException(`"${field}[${index}] must be an object or string.`)
    if ('title' in item && !isString(item.title)) {
      throw new BadRequestException(`"${field}[${index}].title" must be a string.`)
    }
    if ('skills' in item && !isStringArray(item.skills)) {
      throw new BadRequestException(`"${field}[${index}].skills" must be an array of strings.`)
    }
    if ('description' in item && !isString(item.description)) {
      throw new BadRequestException(`"${field}[${index}].description" must be a string.`)
    }
  })
}
