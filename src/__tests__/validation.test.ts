import { describe, it, expect } from 'vitest';
import {
  validateName,
  validateBoolValue,
  validateIntValue,
  validateDefaultValue,
} from '../utils/validation';

describe('validateName', () => {
  it('空名称应返回错误', () => {
    const result = validateName('', [], 'id1', new Map());
    expect(result.valid).toBe(false);
    expect(result.error).toBe('名称不能为空');
  });

  it('纯空格名称应返回错误', () => {
    const result = validateName('   ', [], 'id1', new Map());
    expect(result.valid).toBe(false);
  });

  it('唯一名称应通过校验', () => {
    const map = new Map([['id1', 'counter']]);
    const result = validateName('newVar', [], 'id2', map);
    expect(result.valid).toBe(true);
    expect(result.normalizedValue).toBe('newVar');
  });

  it('重复名称（大小写不同）应返回错误', () => {
    const map = new Map([['id1', 'counter']]);
    const result = validateName('Counter', [], 'id2', map);
    expect(result.valid).toBe(false);
    expect(result.error).toBe('Name already exists');
  });

  it('自身名称不变应通过校验', () => {
    const map = new Map([['id1', 'counter']]);
    const result = validateName('counter', [], 'id1', map);
    expect(result.valid).toBe(true);
  });

  it('名称自动去除首尾空格', () => {
    const map = new Map<string, string>();
    const result = validateName('  myVar  ', [], 'id1', map);
    expect(result.valid).toBe(true);
    expect(result.normalizedValue).toBe('myVar');
  });
});

describe('validateBoolValue', () => {
  it('TRUE 应通过校验', () => {
    const result = validateBoolValue('TRUE');
    expect(result.valid).toBe(true);
    expect(result.normalizedValue).toBe('TRUE');
  });

  it('FALSE 应通过校验', () => {
    const result = validateBoolValue('FALSE');
    expect(result.valid).toBe(true);
    expect(result.normalizedValue).toBe('FALSE');
  });

  it('小写 true 应转为 TRUE', () => {
    const result = validateBoolValue('true');
    expect(result.valid).toBe(true);
    expect(result.normalizedValue).toBe('TRUE');
  });

  it('小写 false 应转为 FALSE', () => {
    const result = validateBoolValue('false');
    expect(result.valid).toBe(true);
    expect(result.normalizedValue).toBe('FALSE');
  });

  it('混合大小写 TrUe 应转为 TRUE', () => {
    const result = validateBoolValue('TrUe');
    expect(result.valid).toBe(true);
    expect(result.normalizedValue).toBe('TRUE');
  });

  it('无效值 yes 应返回错误', () => {
    const result = validateBoolValue('yes');
    expect(result.valid).toBe(false);
  });

  it('无效值 123 应返回错误', () => {
    const result = validateBoolValue('123');
    expect(result.valid).toBe(false);
  });

  it('带空格的 TRUE 应通过校验', () => {
    const result = validateBoolValue('  TRUE  ');
    expect(result.valid).toBe(true);
    expect(result.normalizedValue).toBe('TRUE');
  });
});

describe('validateIntValue', () => {
  it('0 应通过校验', () => {
    const result = validateIntValue('0');
    expect(result.valid).toBe(true);
    expect(result.normalizedValue).toBe('0');
  });

  it('正整数 42 应通过校验', () => {
    const result = validateIntValue('42');
    expect(result.valid).toBe(true);
  });

  it('负整数 -100 应通过校验', () => {
    const result = validateIntValue('-100');
    expect(result.valid).toBe(true);
  });

  it('INT 最大值 2147483647 应通过校验', () => {
    const result = validateIntValue('2147483647');
    expect(result.valid).toBe(true);
  });

  it('INT 最小值 -2147483648 应通过校验', () => {
    const result = validateIntValue('-2147483648');
    expect(result.valid).toBe(true);
  });

  it('小数 3.14 应返回错误', () => {
    const result = validateIntValue('3.14');
    expect(result.valid).toBe(false);
  });

  it('超出范围的 9999999999 应返回错误', () => {
    const result = validateIntValue('9999999999');
    expect(result.valid).toBe(false);
  });

  it('超出范围的最小值应返回错误', () => {
    const result = validateIntValue('-2147483649');
    expect(result.valid).toBe(false);
  });

  it('非数字字符串 abc 应返回错误', () => {
    const result = validateIntValue('abc');
    expect(result.valid).toBe(false);
  });

  it('科学计数法 1e5 应返回错误', () => {
    const result = validateIntValue('1e5');
    expect(result.valid).toBe(false);
  });
});

describe('validateDefaultValue', () => {
  it('BOOL 类型 TRUE 应通过校验', () => {
    const result = validateDefaultValue('TRUE', 'BOOL');
    expect(result.valid).toBe(true);
    expect(result.normalizedValue).toBe('TRUE');
  });

  it('INT 类型 42 应通过校验', () => {
    const result = validateDefaultValue('42', 'INT');
    expect(result.valid).toBe(true);
  });

  it('INT 类型 3.14 应返回错误', () => {
    const result = validateDefaultValue('3.14', 'INT');
    expect(result.valid).toBe(false);
  });

  it('BOOL 类型 yes 应返回错误', () => {
    const result = validateDefaultValue('yes', 'BOOL');
    expect(result.valid).toBe(false);
  });
});
