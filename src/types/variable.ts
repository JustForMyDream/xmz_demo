/** 变量数据类型 */
export type DataType = 'BOOL' | 'INT';

/** 变量实体 */
export interface Variable {
  /** 唯一标识（内部用） */
  id: string;
  /** 自增序号（只读，表格展示用） */
  index: number;
  /** 变量名 */
  name: string;
  /** 数据类型 */
  dataType: DataType;
  /** 默认值 */
  defaultValue: string;
  /** 注释 */
  comment: string;
}

/** 数据类型对应的默认值 */
export const DEFAULT_VALUES: Record<DataType, string> = {
  BOOL: 'TRUE',
  INT: '0',
};

/** INT 类型的数值范围 */
export const INT_MIN = -2147483648;
export const INT_MAX = 2147483647;

/** 创建新变量的工厂函数 */
export function createEmptyVariable(maxIndex: number): Variable {
  return {
    id: crypto.randomUUID(),
    index: maxIndex + 1,
    name: '',
    dataType: 'BOOL',
    defaultValue: 'TRUE',
    comment: '',
  };
}
