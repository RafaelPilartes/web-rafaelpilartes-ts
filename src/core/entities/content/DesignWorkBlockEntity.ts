import { BaseEntity } from '@/core/entities/BaseEntity'
import { DesignBlockData, DesignBlockType, DesignWorkBlockProps } from '@/types/database/content'

/** One modular block of a design case study (cover, colour, mockups…). */
export class DesignWorkBlockEntity extends BaseEntity {
  public readonly work_id: string
  public readonly type: DesignBlockType
  public readonly position: number
  public readonly data: DesignBlockData

  constructor(props: DesignWorkBlockProps) {
    super(props.id ?? '', props.created_at, props.updated_at)
    this.work_id = props.work_id
    this.type = props.type
    this.position = props.position
    this.data = props.data ?? {}
  }
}
