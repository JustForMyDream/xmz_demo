import { create } from 'zustand';
import type { Variable } from '../types/variable';
import { DEFAULT_VALUES, createEmptyVariable } from '../types/variable';

interface VariableState {
  variables: Variable[];
  selectedRowKeys: React.Key[];

  addRow: () => void;
  deleteSelectedRows: () => void;
  updateCell: (id: string, field: keyof Variable, value: string) => void;
  setSelectedRowKeys: (keys: React.Key[]) => void;
}

export const useVariableStore = create<VariableState>((set) => ({
  variables: [],
  selectedRowKeys: [],

  addRow: () =>
    set((state) => {
      const maxIndex =
        state.variables.length > 0
          ? Math.max(...state.variables.map((v) => v.index))
          : 0;
      const newVar = createEmptyVariable(maxIndex);
      return { variables: [...state.variables, newVar] };
    }),

  deleteSelectedRows: () =>
    set((state) => {
      const selectedSet = new Set(state.selectedRowKeys);
      const remaining = state.variables.filter((v) => !selectedSet.has(v.id));
      // 重新计算 index
      const recalculated = remaining.map((v, i) => ({
        ...v,
        index: i + 1,
      }));
      return {
        variables: recalculated,
        selectedRowKeys: [],
      };
    }),

  updateCell: (id: string, field: keyof Variable, value: string) =>
    set((state) => ({
      variables: state.variables.map((v) => {
        if (v.id !== id) return v;
        if (field === 'dataType') {
          // 切换数据类型时，联动更新默认值
          const newType = value as 'BOOL' | 'INT';
          return {
            ...v,
            dataType: newType,
            defaultValue: DEFAULT_VALUES[newType],
          };
        }
        return { ...v, [field]: value };
      }),
    })),

  setSelectedRowKeys: (keys: React.Key[]) =>
    set({ selectedRowKeys: keys }),
}));
