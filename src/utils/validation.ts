import type { DataType } from '../types/variable';
import { INT_MIN, INT_MAX } from '../types/variable';

export interface ValidationResult {
  valid: boolean;
  error?: string;
  /** 规范化后的值（如 BOOL 统一转大写） */
  normalizedValue?: string;
}

/**
 * 校验变量名
 * - 不能为空
 * - 不能与已有名称重复（不区分大小写）
 */
export function validateName(
  name: string,
  _existingNames: string[],
  currentId: string,
  idToNameMap: Map<string, string>
): ValidationResult {
  const trimmed = name.trim();

  if (!trimmed) {
    return { valid: false, error: '名称不能为空' };
  }

  // 检查唯一性：遍历所有变量，排除自身
  const lowerName = trimmed.toLowerCase();
  for (const [id, existingName] of idToNameMap) {
    if (id !== currentId && existingName.toLowerCase() === lowerName) {
      return { valid: false, error: 'Name already exists' };
    }
  }

  return { valid: true, normalizedValue: trimmed };
}

/**
 * 校验 BOOL 类型的默认值
 * - 接受 true/false/TRUE/FALSE（不区分大小写）
 * - 统一转为大写格式
 */
export function validateBoolValue(value: string): ValidationResult {
  const trimmed = value.trim();
  const upper = trimmed.toUpperCase();

  if (upper === 'TRUE' || upper === 'FALSE') {
    return { valid: true, normalizedValue: upper };
  }

  return { valid: false, error: 'BOOL 类型只能输入 TRUE 或 FALSE' };
}

/**
 * 校验 INT 类型的默认值
 * - 必须是整数
 * - 范围：-2147483648 ~ 2147483647
 */
export function validateIntValue(value: string): ValidationResult {
  const trimmed = value.trim();

  // 检查是否为有效的整数格式
  const intRegex = /^-?\d+$/;
  if (!intRegex.test(trimmed)) {
    return { valid: false, error: '请输入有效的整数' };
  }

  const num = Number(trimmed);

  // 检查是否为安全整数范围内
  if (!Number.isSafeInteger(num)) {
    return { valid: false, error: `数值超出范围（${INT_MIN} ~ ${INT_MAX}）` };
  }

  if (num < INT_MIN || num > INT_MAX) {
    return { valid: false, error: `数值超出范围（${INT_MIN} ~ ${INT_MAX}）` };
  }

  return { valid: true, normalizedValue: String(num) };
}

/**
 * 根据数据类型校验默认值
 */
export function validateDefaultValue(
  value: string,
  dataType: DataType
): ValidationResult {
  if (dataType === 'BOOL') {
    return validateBoolValue(value);
  }
  return validateIntValue(value);
}
