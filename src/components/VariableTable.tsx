import React, { useState, useCallback, useRef } from 'react';
import { Table, Button, Input, Select, Space, message, Typography } from 'antd';
import { PlusOutlined, DeleteOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import { useVariableStore } from '../store/useVariableStore';
import { validateName, validateDefaultValue } from '../utils/validation';
import type { Variable } from '../types/variable';

const { Text } = Typography;

/** 当前正在编辑的单元格信息 */
interface EditingCell {
  id: string;
  field: keyof Variable;
}

const VariableTable: React.FC = () => {
  const {
    variables,
    selectedRowKeys,
    addRow,
    deleteSelectedRows,
    updateCell,
    setSelectedRowKeys,
  } = useVariableStore();

  const [editingCell, setEditingCell] = useState<EditingCell | null>(null);
  const [editValue, setEditValue] = useState('');
  const originalValueRef = useRef('');

  // ==================== 编辑辅助函数 ====================

  /** 进入编辑模式 */
  const startEdit = useCallback(
    (id: string, field: keyof Variable, currentValue: string) => {
      setEditingCell({ id, field });
      setEditValue(currentValue);
      originalValueRef.current = currentValue;
    },
    []
  );

  /** 取消编辑（恢复原值） */
  const cancelEdit = useCallback(() => {
    setEditingCell(null);
  }, []);

  /** 保存编辑 */
  const saveEdit = useCallback(
    (id: string, field: keyof Variable) => {
      const variable = variables.find((v) => v.id === id);
      if (!variable) {
        setEditingCell(null);
        return;
      }

      const trimmedValue = editValue.trim();

      // === 名称字段校验 ===
      if (field === 'name') {
        const idToNameMap = new Map(variables.map((v) => [v.id, v.name]));
        const result = validateName(trimmedValue, [], id, idToNameMap);

        if (!result.valid) {
          // message.error(result.error || '名称校验失败');
          message.error(result.error || '名称校验失败');
          // 恢复原值
          setEditValue(originalValueRef.current);
          setEditingCell(null);
          return;
        }
        updateCell(id, field, result.normalizedValue!);
        setEditingCell(null);
        return;
      }

      // === 默认值字段校验 ===
      if (field === 'defaultValue') {
        const result = validateDefaultValue(trimmedValue, variable.dataType);

        if (!result.valid) {
          message.error(result.error || '默认值格式不正确');
          setEditValue(originalValueRef.current);
          setEditingCell(null);
          return;
        }
        updateCell(id, field, result.normalizedValue!);
        setEditingCell(null);
        return;
      }

      // === 注释字段：无需校验，直接保存 ===
      if (field === 'comment') {
        updateCell(id, field, trimmedValue);
        setEditingCell(null);
        return;
      }

      setEditingCell(null);
    },
    [editValue, variables, updateCell]
  );

  /** 判断某个单元格是否处于编辑状态 */
  const isEditing = useCallback(
    (id: string, field: keyof Variable) =>
      editingCell?.id === id && editingCell?.field === field,
    [editingCell]
  );

  // ==================== 列定义 ====================

  const columns: ColumnsType<Variable> = [
    // AC1: Index 列 — 只读、自动生成
    {
      title: 'Index',
      dataIndex: 'index',
      key: 'index',
      width: 80,
      align: 'center',
      render: (index: number) => (
        <Text type="secondary">{index}</Text>
      ),
    },

    // AC4: Name 列 — 点击编辑，校验唯一性和非空
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
      width: 200,
      render: (_: string, record: Variable) => {
        const editing = isEditing(record.id, 'name');
        if (editing) {
          return (
            <Input
              autoFocus
              value={editValue}
              onChange={(e) => setEditValue(e.target.value)}
              onBlur={() => saveEdit(record.id, 'name')}
              onPressEnter={() => {
                // 先 blur 再 focus 下一个
                (document.activeElement as HTMLElement)?.blur();
              }}
              placeholder="输入变量名"
              status={
                editValue.trim() === '' ? 'error' : undefined
              }
            />
          );
        }
        return (
          <div
            style={{ minHeight: 22, cursor: 'pointer' }}
            onClick={() => startEdit(record.id, 'name', record.name)}
          >
            {record.name || (
              <Text type="secondary" italic>
                点击输入
              </Text>
            )}
          </div>
        );
      },
    },

    // AC5: Data Type 列 — 双击显示下拉框
    {
      title: 'Data Type',
      dataIndex: 'dataType',
      key: 'dataType',
      width: 130,
      align: 'center',
      render: (_: string, record: Variable) => {
        const editing = isEditing(record.id, 'dataType');
        if (editing) {
          return (
            <Select
              autoFocus
              value={editValue}
              style={{ width: '100%' }}
              onBlur={() => cancelEdit()}
              onChange={(value) => {
                updateCell(record.id, 'dataType', value);
                setEditingCell(null);
              }}
              options={[
                { value: 'BOOL', label: 'BOOL' },
                { value: 'INT', label: 'INT' },
              ]}
            />
          );
        }
        return (
          <div
            style={{ minHeight: 22, cursor: 'pointer' }}
            onDoubleClick={() =>
              startEdit(record.id, 'dataType', record.dataType)
            }
          >
            {record.dataType || (
              <Text type="secondary" italic>
                双击选择
              </Text>
            )}
          </div>
        );
      },
    },

    // AC6 & AC7: Default Value 列 — 根据类型校验
    {
      title: 'Default Value',
      dataIndex: 'defaultValue',
      key: 'defaultValue',
      width: 170,
      align: 'center',
      render: (_: string, record: Variable) => {
        const editing = isEditing(record.id, 'defaultValue');
        if (editing) {
          return (
            <Input
              autoFocus
              value={editValue}
              onChange={(e) => setEditValue(e.target.value)}
              onBlur={() => saveEdit(record.id, 'defaultValue')}
              onPressEnter={() => {
                (document.activeElement as HTMLElement)?.blur();
              }}
              placeholder={
                record.dataType === 'BOOL'
                  ? 'TRUE 或 FALSE'
                  : '-2147483648 ~ 2147483647'
              }
            />
          );
        }
        return (
          <div
            style={{ minHeight: 22, cursor: 'pointer' }}
            onClick={() =>
              startEdit(record.id, 'defaultValue', record.defaultValue)
            }
          >
            {record.defaultValue || (
              <Text type="secondary" italic>
                点击输入
              </Text>
            )}
          </div>
        );
      },
    },

    // AC8: Comment 列 — 任意文本，可为空
    {
      title: 'Comment',
      dataIndex: 'comment',
      key: 'comment',
      width: 200,
      render: (_: string, record: Variable) => {
        const editing = isEditing(record.id, 'comment');
        if (editing) {
          return (
            <Input
              autoFocus
              value={editValue}
              onChange={(e) => setEditValue(e.target.value)}
              onBlur={() => saveEdit(record.id, 'comment')}
              onPressEnter={() => {
                (document.activeElement as HTMLElement)?.blur();
              }}
              placeholder="输入注释（可选）"
            />
          );
        }
        return (
          <div
            style={{ minHeight: 22, cursor: 'pointer' }}
            onClick={() =>
              startEdit(record.id, 'comment', record.comment)
            }
          >
            {record.comment || (
              <Text type="secondary" italic>
                点击输入
              </Text>
            )}
          </div>
        );
      },
    },
  ];

  // ==================== 行选择配置 ====================

  const rowSelection = {
    selectedRowKeys,
    onChange: (newSelectedRowKeys: React.Key[]) => {
      setSelectedRowKeys(newSelectedRowKeys);
    },
  };

  // ==================== 渲染 ====================

  return (
    <div style={{ padding: 24 }}>
      {/* 标题栏 */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 16,
        }}
      >
        <h2 style={{ margin: 0 }}>变量表编辑器</h2>
        <Text type="secondary">
          共 {variables.length} 个变量
        </Text>
      </div>

      {/* 操作按钮 */}
      <Space style={{ marginBottom: 16 }}>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={addRow}
        >
          Add Row
        </Button>
        <Button
          danger
          icon={<DeleteOutlined />}
          onClick={deleteSelectedRows}
          disabled={selectedRowKeys.length === 0}
        >
          Delete Row
        </Button>
      </Space>

      {/* 变量表格 */}
      <Table<Variable>
        columns={columns}
        dataSource={variables}
        rowKey="id"
        rowSelection={rowSelection}
        bordered
        pagination={false}
        locale={{
          emptyText: '暂无变量，请点击「Add Row」添加',
        }}
        scroll={{ y: 400 }}
      />
    </div>
  );
};

export default VariableTable;
