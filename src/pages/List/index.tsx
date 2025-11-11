import React, { useState, useEffect, useCallback, useRef } from 'react';
import './index.css';

// 类型定义
interface Tag {
  text: string;
  color: 'blue' | 'red';
}

interface NormalDirectory {
  id: string;
  fileName: string;
  tags: Tag[];
  gmtCreateCatalogue: string;
}

interface AbnormalDirectory {
  id: string;
  directory: string;
  fileName: string;
  tags: Tag[];
  source: string;
}

interface ConflictItem {
  id: string;
  similarity: string;
  directory_list: AbnormalDirectory[];
}

interface TableItem {
  id: string;
  drawNumber: string;
  drawName: string;
  fileName: string;
}

interface ApiResponse {
  success: boolean;
  data: {
    records: TableItem[];
    total: number;
    current: number;
  };
}

// 生成模拟数据
const generateNormalDirectories = (): NormalDirectory[] => 
  Array.from({length: 20}, (_, i) => ({
    id: `normal-dir-${i + 1}`,
    fileName: `含目录文件 ${i + 1}.dwg`,
    tags: [
      { text: `阶段${(i % 3) + 1}`, color: 'blue' },
      { text: `单位${(i % 2) + 1}`, color: 'blue' },
      { text: `专业${(i % 4) + 1}`, color: 'red' }
    ],
    gmtCreateCatalogue: `2024-01-${String((i % 28) + 1).padStart(2, '0')} 10:30:00`
  }));

const generateAbnormalConflicts = (): ConflictItem[] => 
  Array.from({length: 15}, (_, i) => ({
    id: `conflict-${i + 1}`,
    similarity: `${85 + (i % 10)}%`,
    directory_list: [
      {
        id: `abnormal-left-${i + 1}`,
        directory: `冲突目录A-${i + 1}`,
        fileName: `abnormal_file_a_${i + 1}.dwg`,
        tags: [
          { text: `阶段${(i % 3) + 1}`, color: 'blue' },
          { text: `单位A`, color: 'blue' },
          { text: `专业${(i % 3) + 1}`, color: 'red' }
        ],
        source: `来源路径A/目录${i + 1}`
      },
      {
        id: `abnormal-right-${i + 1}`,
        directory: `冲突目录B-${i + 1}`,
        fileName: `abnormal_file_b_${i + 1}.dwg`,
        tags: [
          { text: `阶段${(i % 3) + 1}`, color: 'blue' },
          { text: `单位B`, color: 'blue' },
          { text: `专业${(i % 3) + 1}`, color: 'red' }
        ],
        source: `来源路径B/目录${i + 1}`
      }
    ]
  }));

const generateTableData = (dirId: string, type: 'normal' | 'abnormal' = 'normal'): TableItem[] => {
  const count = type === 'normal' ? 80 : 60;
  return Array.from({length: count}, (_, i) => ({
    id: `${dirId}-item-${i + 1}`,
    drawNumber: `${dirId.toUpperCase()}-${String(i + 1).padStart(3, '0')}`,
    drawName: `图纸名称 ${i + 1}`,
    fileName: `drawing_${i + 1}.dwg`
  }));
};

// 模拟API
const mockApi = {
  fetchNormalData: (dirId: string, page: number = 1, pageSize: number = 10): Promise<ApiResponse> => {
    return new Promise(resolve => {
      setTimeout(() => {
        const allData = generateTableData(dirId, 'normal');
        const start = (page - 1) * pageSize;
        const records = allData.slice(start, start + pageSize);
        resolve({
          success: true,
          data: { records, total: allData.length, current: page }
        });
      }, 600);
    });
  },
  fetchAbnormalData: (dirId: string, page: number = 1, pageSize: number = 10): Promise<ApiResponse> => {
    return new Promise(resolve => {
      setTimeout(() => {
        const allData = generateTableData(dirId, 'abnormal');
        const start = (page - 1) * pageSize;
        const records = allData.slice(start, start + pageSize);
        resolve({
          success: true,
          data: { records, total: allData.length, current: page }
        });
      }, 800);
    });
  }
};

// 标签组件
const TagComponent: React.FC<{ tag: Tag }> = ({ tag }) => (
  <span className={`custom-tag ${tag.color}`}>
    {tag.text}
  </span>
);

// 异常目录冲突列表组件
const ConflictDirectoryComparison: React.FC<{
  conflicts: ConflictItem[];
  onSelectDirectory: (dir: AbnormalDirectory) => void;
}> = ({ conflicts, onSelectDirectory }) => {
  const handleClick = (record: AbnormalDirectory) => {
    console.log('点击异常目录项:', record);
    onSelectDirectory(record);
  };

  return (
    <div className="conflict-directory-container">
      {conflicts.map((conflict, index) => (
        <div key={conflict.id} className="conflict-directory-item">
          <div className="conflict-card">
            <div className="conflict-card-header">
              <span>冲突{index + 1}</span>
              <span className="conflict-similarity">重合度 {conflict.similarity}</span>
            </div>
            <div className="conflict-card-body">
              {conflict.directory_list.map((item, idx) => (
                <div
                  key={item.id}
                  className={`directory-conflict-item ${idx !== conflict.directory_list.length - 1 ? 'with-border' : ''}`}
                  onClick={() => handleClick(item)}
                >
                  <div className="directory-detail-section">
                    <div className="directory-header-section">
                      <span className="directory-name-text">
                        {item.directory}
                      </span>
                      <div className="directory-tags-container">
                        {item.tags.map((tag, tagIdx) => (
                          <TagComponent key={tagIdx} tag={tag} />
                        ))}
                      </div>
                    </div>
                    <div className="directory-source-text">来源：{item.source}</div>
                  </div>
                  <div className="directory-actions-section">
                    <button className="action-button">采用目录</button>
                    <button className="action-button">重命名</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

// 右侧面板组件（正常目录用）
const NormalRightPanel: React.FC<{
  directory: NormalDirectory | null;
  tableData: TableItem[];
  tableTotal: number;
  loading: boolean;
  onLoadMore: () => void;
}> = ({ directory, tableData, tableTotal, loading, onLoadMore }) => {
  const contentRef = useRef<HTMLDivElement>(null);
  const [debugInfo, setDebugInfo] = useState('');

  const handleScroll = useCallback((e: React.UIEvent<HTMLDivElement>) => {
    const target = e.target as HTMLDivElement;
    const { scrollTop, scrollHeight, clientHeight } = target;
    const remaining = scrollHeight - scrollTop - clientHeight;
    const nearBottom = remaining < 50;
    
    setDebugInfo(`[正常目录] 滚动: ${Math.round(scrollTop)}, 剩余: ${Math.round(remaining)}, 触底: ${nearBottom}, 数据: ${tableData.length}/${tableTotal}`);

    if (nearBottom && !loading && tableData.length < tableTotal) {
      console.log('[正常目录] 触发加载更多');
      onLoadMore();
    }
  }, [loading, tableData.length, tableTotal, onLoadMore]);

  useEffect(() => {
    const element = contentRef.current;
    if (element && directory) {
      console.log('[正常目录] 绑定滚动监听');
      const handleScrollEvent = (e: Event) => {
        handleScroll(e as any);
      };
      element.addEventListener('scroll', handleScrollEvent);
      return () => {
        console.log('[正常目录] 移除滚动监听');
        element.removeEventListener('scroll', handleScrollEvent);
      };
    }
  }, [directory, handleScroll]);

  if (!directory) {
    return (
      <div className="right-content-panel">
        <div className="empty-placeholder">请选择左侧含目录文件</div>
      </div>
    );
  }

  return (
    <div className="right-content-panel">
      <div className="right-panel-header">
        <div className="right-header-title">
          {directory.fileName} (共{tableTotal}条)
        </div>
        <div className="right-header-tags">
          {directory.tags.map((tag, i) => (
            <TagComponent key={i} tag={tag} />
          ))}
        </div>
        <div className="right-header-subtitle">
          {directory.gmtCreateCatalogue}
        </div>
      </div>
      <div 
        className="right-panel-content"
        ref={contentRef}
        onScroll={handleScroll}
      >
        {tableData.map(item => (
          <div key={item.id} className="data-table-row">
            <div className="table-row-main">
              <div className="table-row-title">{item.drawNumber}</div>
              <div className="table-row-subtitle">{item.drawName}</div>
            </div>
            <div className="table-row-extra">{item.fileName}</div>
          </div>
        ))}
        {loading && (
          <div className="loading-indicator">正在加载...</div>
        )}
        {!loading && tableData.length === 0 && (
          <div className="empty-placeholder">暂无数据</div>
        )}
        {!loading && tableData.length > 0 && tableData.length >= tableTotal && (
          <div className="end-indicator">已加载全部数据</div>
        )}
      </div>
      {debugInfo && (
        <div className="debug-panel">
          <div className="debug-title">调试信息:</div>
          <div className="debug-content">{debugInfo}</div>
        </div>
      )}
    </div>
  );
};

// 右侧面板组件（异常目录用 - 有问题版本）
const AbnormalRightPanel: React.FC<{
  directory: AbnormalDirectory | null;
  tableData: TableItem[];
  tableTotal: number;
  loading: boolean;
  onLoadMore: () => void;
}> = ({ directory, tableData, tableTotal, loading, onLoadMore }) => {
  const contentRef = useRef<HTMLDivElement>(null);
  const [debugInfo, setDebugInfo] = useState('');

  const handleScroll = useCallback((e: React.UIEvent<HTMLDivElement>) => {
    const target = e.target as HTMLDivElement;
    const { scrollTop, scrollHeight, clientHeight } = target;
    const remaining = scrollHeight - scrollTop - clientHeight;
    const nearBottom = remaining < 50;
    
    setDebugInfo(`[异常目录-有问题版] 滚动: ${Math.round(scrollTop)}, 剩余: ${Math.round(remaining)}, 触底: ${nearBottom}, 数据: ${tableData.length}/${tableTotal}`);

    if (nearBottom && !loading && tableData.length < tableTotal) {
      console.log('[异常目录] 触发加载更多 - 但可能不会生效');
      onLoadMore();
    }
  }, [loading, tableData.length, tableTotal, onLoadMore]);

  // 故意注释掉滚动事件绑定，模拟原问题
  // useEffect(() => {
  //   const element = contentRef.current;
  //   if (element && directory) {
  //     console.log('[异常目录] 绑定滚动监听');
  //     const handleScrollEvent = (e: Event) => {
  //       handleScroll(e as any);
  //     };
  //     element.addEventListener('scroll', handleScrollEvent);
  //     return () => {
  //       console.log('[异常目录] 移除滚动监听');
  //       element.removeEventListener('scroll', handleScrollEvent);
  //     };
  //   }
  // }, [directory, handleScroll]);

  if (!directory) {
    return (
      <div className="right-content-panel">
        <div className="empty-placeholder">请选择左侧异常目录</div>
      </div>
    );
  }

  return (
    <div className="right-content-panel">
      <div className="right-panel-header">
        <div className="right-header-title">
          {directory.fileName || directory.directory} (共{tableTotal}条)
        </div>
        <div className="right-header-tags">
          {directory.tags.map((tag, i) => (
            <TagComponent key={i} tag={tag} />
          ))}
        </div>
        <div className="right-header-subtitle">
          {directory.source}
        </div>
        <div className="right-header-actions">
          <button className="action-button">采用目录</button>
          <button className="action-button">重命名</button>
        </div>
      </div>
      <div 
        className="right-panel-content"
        ref={contentRef}
        onScroll={handleScroll}
      >
        {tableData.map(item => (
          <div key={item.id} className="data-table-row">
            <div className="table-row-main">
              <div className="table-row-title">{item.drawNumber}</div>
              <div className="table-row-subtitle">{item.drawName}</div>
            </div>
            <div className="table-row-extra">{item.fileName}</div>
          </div>
        ))}
        {loading && (
          <div className="loading-indicator">正在加载...</div>
        )}
        {!loading && tableData.length === 0 && (
          <div className="empty-placeholder">暂无数据</div>
        )}
        {!loading && tableData.length > 0 && tableData.length >= tableTotal && (
          <div className="end-indicator">已加载全部数据</div>
        )}
      </div>
      {debugInfo && (
        <div className="debug-panel error-type">
          <div className="debug-title">调试信息 (有问题版本):</div>
          <div className="debug-content">{debugInfo}</div>
          <div className="debug-error-message">
            问题：滚动事件未正确绑定
          </div>
        </div>
      )}
    </div>
  );
};

// 主应用组件
const ScrollLoadingComparison: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'dir-total' | 'dir-abnormal'>('dir-total');
  const [selectedNormalDir, setSelectedNormalDir] = useState<NormalDirectory | null>(null);
  const [selectedAbnormalDir, setSelectedAbnormalDir] = useState<AbnormalDirectory | null>(null);
  
  // 正常目录状态
  const [normalTableData, setNormalTableData] = useState<TableItem[]>([]);
  const [normalTableTotal, setNormalTableTotal] = useState(0);
  const [normalLoading, setNormalLoading] = useState(false);
  const [normalCurrentPage, setNormalCurrentPage] = useState(1);
  
  // 异常目录状态
  const [abnormalTableData, setAbnormalTableData] = useState<TableItem[]>([]);
  const [abnormalTableTotal, setAbnormalTableTotal] = useState(0);
  const [abnormalLoading, setAbnormalLoading] = useState(false);
  const [abnormalCurrentPage, setAbnormalCurrentPage] = useState(1);

  const normalDirectories = generateNormalDirectories();
  const abnormalConflicts = generateAbnormalConflicts();

  // 加载正常目录数据
  const loadNormalData = useCallback(async (dirId: string, page: number, reset = false) => {
    console.log(`[正常目录] 加载数据: ${dirId}, 第${page}页, 重置:${reset}`);
    setNormalLoading(true);
    
    try {
      const result = await mockApi.fetchNormalData(dirId, page);
      if (result.success) {
        setNormalTableData(prev => reset ? result.data.records : [...prev, ...result.data.records]);
        setNormalTableTotal(result.data.total);
        console.log(`[正常目录] 加载成功: ${result.data.records.length}条数据`);
      }
    } catch (error) {
      console.error('[正常目录] 加载失败:', error);
    } finally {
      setNormalLoading(false);
    }
  }, []);

  // 加载异常目录数据
  const loadAbnormalData = useCallback(async (dirId: string, page: number, reset = false) => {
    console.log(`[异常目录] 加载数据: ${dirId}, 第${page}页, 重置:${reset}`);
    setAbnormalLoading(true);
    
    try {
      const result = await mockApi.fetchAbnormalData(dirId, page);
      if (result.success) {
        setAbnormalTableData(prev => reset ? result.data.records : [...prev, ...result.data.records]);
        setAbnormalTableTotal(result.data.total);
        console.log(`[异常目录] 加载成功: ${result.data.records.length}条数据`);
      }
    } catch (error) {
      console.error('[异常目录] 加载失败:', error);
    } finally {
      setAbnormalLoading(false);
    }
  }, []);

  // 选择正常目录
  const selectNormalDirectory = useCallback((dir: NormalDirectory) => {
    console.log('[正常目录] 选择目录:', dir.fileName);
    setSelectedNormalDir(dir);
    setNormalTableData([]);
    setNormalCurrentPage(1);
    loadNormalData(dir.id, 1, true);
  }, [loadNormalData]);

  // 选择异常目录
  const selectAbnormalDirectory = useCallback((dir: AbnormalDirectory) => {
    console.log('[异常目录] 选择目录:', dir.directory);
    setSelectedAbnormalDir(dir);
    setAbnormalTableData([]);
    setAbnormalCurrentPage(1);
    loadAbnormalData(dir.id, 1, true);
  }, [loadAbnormalData]);

  // 正常目录加载更多
  const loadMoreNormal = useCallback(() => {
    if (selectedNormalDir && !normalLoading && normalTableData.length < normalTableTotal) {
      const nextPage = normalCurrentPage + 1;
      console.log('[正常目录] 加载更多，第', nextPage, '页');
      setNormalCurrentPage(nextPage);
      loadNormalData(selectedNormalDir.id, nextPage, false);
    }
  }, [selectedNormalDir, normalLoading, normalTableData.length, normalTableTotal, normalCurrentPage, loadNormalData]);

  // 异常目录加载更多
  const loadMoreAbnormal = useCallback(() => {
    if (selectedAbnormalDir && !abnormalLoading && abnormalTableData.length < abnormalTableTotal) {
      const nextPage = abnormalCurrentPage + 1;
      console.log('[异常目录] 加载更多，第', nextPage, '页');
      setAbnormalCurrentPage(nextPage);
      loadAbnormalData(selectedAbnormalDir.id, nextPage, false);
    }
  }, [selectedAbnormalDir, abnormalLoading, abnormalTableData.length, abnormalTableTotal, abnormalCurrentPage, loadAbnormalData]);

  // 切换tab时重置状态
  const handleTabChange = (tabKey: 'dir-total' | 'dir-abnormal') => {
    setActiveTab(tabKey);
    setSelectedNormalDir(null);
    setSelectedAbnormalDir(null);
    setNormalTableData([]);
    setAbnormalTableData([]);
  };

  return (
    <div className="scroll-comparison-wrapper">
      <div className="scroll-comparison-container">
        <div className="comparison-header">
          含目录文件 vs 异常目录文件 滚动加载对比
        </div>
        
        <div className="tabs-wrapper">
          <button 
            className={`tab-button ${activeTab === 'dir-total' ? 'active' : ''}`}
            onClick={() => handleTabChange('dir-total')}
          >
            含目录文件 ({normalDirectories.length}) - 正常工作
          </button>
          <button 
            className={`tab-button ${activeTab === 'dir-abnormal' ? 'active' : ''}`}
            onClick={() => handleTabChange('dir-abnormal')}
          >
            异常目录文件 ({abnormalConflicts.length}) - 有滚动问题
          </button>
        </div>
        
        <div className="content-wrapper">
          <div className="left-sidebar">
            {activeTab === 'dir-total' && normalDirectories.map(dir => (
              <div 
                key={dir.id}
                className={`directory-list-item ${selectedNormalDir?.id === dir.id ? 'selected' : ''}`}
                onClick={() => selectNormalDirectory(dir)}
              >
                <div className="directory-item-name">{dir.fileName}</div>
                <div className="directory-item-tags">
                  {dir.tags.map((tag, i) => (
                    <TagComponent key={i} tag={tag} />
                  ))}
                </div>
                <div className="directory-item-time">
                  {dir.gmtCreateCatalogue}
                </div>
              </div>
            ))}
            {activeTab === 'dir-abnormal' && (
              <ConflictDirectoryComparison 
                conflicts={abnormalConflicts}
                onSelectDirectory={selectAbnormalDirectory}
              />
            )}
          </div>
          
          {activeTab === 'dir-total' && (
            <NormalRightPanel 
              directory={selectedNormalDir}
              tableData={normalTableData}
              tableTotal={normalTableTotal}
              loading={normalLoading}
              onLoadMore={loadMoreNormal}
            />
          )}
          
          {activeTab === 'dir-abnormal' && (
            <AbnormalRightPanel 
              directory={selectedAbnormalDir}
              tableData={abnormalTableData}
              tableTotal={abnormalTableTotal}
              loading={abnormalLoading}
              onLoadMore={loadMoreAbnormal}
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default ScrollLoadingComparison;