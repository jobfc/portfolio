import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common'
import {
  ContentSection,
  Prisma,
  PortfolioEntry,
  ContentRevision,
} from '@prisma/client'
import { PrismaService } from '../prisma.service'
import { validateSectionData } from './content-data.validation'

@Injectable()
export class ContentService {
  constructor(private readonly prisma: PrismaService) {}

  private async snapshot(
    tx: Prisma.TransactionClient,
    entry: PortfolioEntry,
    adminId: string,
  ) {
    await tx.contentRevision.create({
      data: {
        entryId: entry.id,
        section: entry.section,
        title: entry.title,
        slug: entry.slug,
        data: entry.data as Prisma.InputJsonValue,
        state: entry.state,
        visible: entry.visible,
        sortOrder: entry.sortOrder,
        changedBy: adminId,
      },
    })
  }

  private async findActive(id: string) {
    const entry = await this.prisma.portfolioEntry.findFirst({
      where: { id, deletedAt: null },
    })

    if (!entry) throw new NotFoundException('Portfolio entry not found')
    return entry
  }

  private async findArchived(id: string) {
    const entry = await this.prisma.portfolioEntry.findFirst({
      where: { id, deletedAt: { not: null } },
    })

    if (!entry) throw new NotFoundException('Archived portfolio entry not found')
    return entry
  }

  private handleDatabaseError(error: unknown): never {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2002'
    ) {
      throw new ConflictException(
        'An entry with this slug already exists in this section.',
      )
    }
    throw error
  }

  private revisionUpdateData(revision: ContentRevision) {
    return {
      title: revision.title,
      slug: revision.slug,
      data: revision.data as Prisma.InputJsonValue,
      state: revision.state,
      visible: revision.visible,
      sortOrder: revision.sortOrder,
    }
  }

  async publicList() {
    return this.prisma.portfolioEntry.findMany({
      where: {
        state: 'PUBLISHED',
        visible: true,
        deletedAt: null,
      },
      orderBy: [
        { section: 'asc' },
        { sortOrder: 'asc' },
        { createdAt: 'asc' },
      ],
      select: {
        id: true,
        section: true,
        title: true,
        slug: true,
        data: true,
        sortOrder: true,
        publishedAt: true,
        visible: true,
        state: true,
      },
    })
  }

  async adminList(section?: ContentSection) {
    return this.prisma.portfolioEntry.findMany({
      where: {
        deletedAt: null,
        ...(section ? { section } : {}),
      },
      orderBy: [
        { section: 'asc' },
        { sortOrder: 'asc' },
        { updatedAt: 'desc' },
      ],
    })
  }

  async archivedList() {
    return this.prisma.portfolioEntry.findMany({
      where: { deletedAt: { not: null } },
      orderBy: [{ deletedAt: 'desc' }, { updatedAt: 'desc' }],
    })
  }

  async create(data: {
    section: ContentSection
    title: string
    slug: string
    data: Record<string, unknown>
    visible?: boolean
    sortOrder?: number
  }) {
    validateSectionData(data.section, data.data)
    try {
      return await this.prisma.portfolioEntry.create({
        data: {
          section: data.section,
          title: data.title,
          slug: data.slug,
          data: data.data as Prisma.InputJsonValue,
          visible: data.visible ?? true,
          sortOrder: data.sortOrder ?? 0,
        },
      })
    } catch (error) {
      this.handleDatabaseError(error)
    }
  }

  async update(
    id: string,
    changes: {
      title?: string
      slug?: string
      data?: Record<string, unknown>
      visible?: boolean
      sortOrder?: number
    },
    adminId: string,
  ) {
    const existing = await this.findActive(id)
    if (changes.data !== undefined) validateSectionData(existing.section, changes.data)
    const { data: jsonData, ...scalarChanges } = changes

    try {
      return await this.prisma.$transaction(async (tx) => {
        await this.snapshot(tx, existing, adminId)
        return tx.portfolioEntry.update({
          where: { id },
          data: {
            ...scalarChanges,
            ...(jsonData !== undefined
              ? { data: jsonData as Prisma.InputJsonValue }
              : {}),
          },
        })
      })
    } catch (error) {
      this.handleDatabaseError(error)
    }
  }

  async publish(id: string, adminId: string) {
    const entry = await this.findActive(id)
    return this.prisma.$transaction(async (tx) => {
      await this.snapshot(tx, entry, adminId)
      return tx.portfolioEntry.update({
        where: { id },
        data: { state: 'PUBLISHED', publishedAt: new Date() },
      })
    })
  }

  async unpublish(id: string, adminId: string) {
    const entry = await this.findActive(id)
    return this.prisma.$transaction(async (tx) => {
      await this.snapshot(tx, entry, adminId)
      return tx.portfolioEntry.update({
        where: { id },
        data: { state: 'DRAFT' },
      })
    })
  }

  async remove(id: string, adminId: string) {
    const entry = await this.findActive(id)
    return this.prisma.$transaction(async (tx) => {
      await this.snapshot(tx, entry, adminId)
      await tx.portfolioEntry.update({
        where: { id },
        data: { deletedAt: new Date(), visible: false, state: 'DRAFT' },
      })
      return { success: true, archived: true }
    })
  }

  async restoreArchived(id: string, adminId: string) {
    const entry = await this.findArchived(id)
    const archiveSnapshot = await this.prisma.contentRevision.findFirst({
      where: { entryId: id },
      orderBy: { createdAt: 'desc' },
    })

    if (!archiveSnapshot) {
      throw new ConflictException(
        'This archived entry has no revision snapshot and cannot be safely restored.',
      )
    }

    try {
      return await this.prisma.$transaction(async (tx) => {
        await this.snapshot(tx, entry, adminId)
        return tx.portfolioEntry.update({
          where: { id },
          data: {
            ...this.revisionUpdateData(archiveSnapshot),
            deletedAt: null,
            publishedAt:
              archiveSnapshot.state === 'PUBLISHED'
                ? entry.publishedAt ?? new Date()
                : null,
          },
        })
      })
    } catch (error) {
      this.handleDatabaseError(error)
    }
  }

  async revisions(id: string) {
    const entry = await this.prisma.portfolioEntry.findUnique({
      where: { id },
      select: { id: true },
    })
    if (!entry) throw new NotFoundException('Portfolio entry not found')

    return this.prisma.contentRevision.findMany({
      where: { entryId: id },
      orderBy: { createdAt: 'desc' },
      take: 100,
    })
  }

  async restoreRevision(id: string, revisionId: string, adminId: string) {
    const entry = await this.findActive(id)
    const revision = await this.prisma.contentRevision.findFirst({
      where: { id: revisionId, entryId: id },
    })

    if (!revision) {
      throw new NotFoundException('Revision not found for this portfolio entry')
    }

    try {
      return await this.prisma.$transaction(async (tx) => {
        await this.snapshot(tx, entry, adminId)
        return tx.portfolioEntry.update({
          where: { id },
          data: {
            ...this.revisionUpdateData(revision),
            publishedAt:
              revision.state === 'PUBLISHED'
                ? entry.publishedAt ?? new Date()
                : null,
          },
        })
      })
    } catch (error) {
      this.handleDatabaseError(error)
    }
  }
}
