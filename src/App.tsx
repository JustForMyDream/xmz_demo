import { ConfigProvider, theme } from 'antd';
import VariableTable from './components/VariableTable';
import './App.css';

function App() {
  return (
    <ConfigProvider
      theme={{
        algorithm: theme.defaultAlgorithm,
        token: {
          colorPrimary: '#1677ff',
        },
      }}
    >
      <div className="app-container">
        <VariableTable />
      </div>
    </ConfigProvider>
  );
}

export default App;
