import React, { useState } from "react";
import { Upload, Button, Table, message, UploadFile } from "antd";
import * as XLSX from "xlsx";

interface DataType {
    key: React.Key;
    name: string;
    age: number;
    address: string;
}

const ExcelTable: React.FC = () => {
    const [data, setData] = useState<DataType[]>([]);
    const [fileList, setFileList] = useState<UploadFile[]>([]);

    const columns = [
        { title: "姓名", dataIndex: "name", key: "name" },
        { title: "年龄", dataIndex: "age", key: "age" },
        { title: "地址", dataIndex: "address", key: "address" },
    ];

    /** 导入 Excel 文件 */
    const handleImport = async (file: File) => {
        try {
            const arrayBuffer = await file.arrayBuffer();
            const workbook = XLSX.read(arrayBuffer, { type: "array" });
            console.log('workbook', workbook);

            const sheet = workbook.Sheets[workbook.SheetNames[0]];
            console.log('sheet', sheet);

            const rows = XLSX.utils.sheet_to_json<any[]>(sheet, { header: 1 });
            console.log('rows', rows);
            if (rows.length < 2) {
                message.warning("Excel 内容为空或格式不正确");
                return;
            }

            const headers = rows[0];
            const body = rows.slice(1);

            const mapped = body.map((row, i) => ({
                key: i,
                name: row[headers.indexOf("姓名")] || "",
                age: row[headers.indexOf("年龄")] || "",
                address: row[headers.indexOf("地址")] || "",
            }));

            setData(mapped);
            setFileList([file as any]);
            message.success("导入成功！");
        } catch (error) {
            message.error("文件解析失败，请检查 Excel 格式");
        }
    };

    /** 导出 Excel 数据 */
    const handleExportData = () => {
        if (data.length === 0) {
            message.warning("没有可导出的数据");
            return;
        }

        const exportData = data.map((item) => ({
            姓名: item.name,
            年龄: item.age,
            地址: item.address,
        }));

        const sheet = XLSX.utils.json_to_sheet(exportData);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, sheet, "数据");
        XLSX.writeFile(workbook, `导出数据_${new Date().toLocaleDateString()}.xlsx`);
    };

    /** 导出模板文件 */
    const handleExportTemplate = () => {
        const template = [{ 姓名: "", 年龄: "", 地址: "" }];
        const sheet = XLSX.utils.json_to_sheet(template);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, sheet, "模板");
        XLSX.writeFile(workbook, "标准格式文件.xlsx");
    };

    /** 上传配置 */
    const uploadProps = {
        accept: ".xls,.xlsx",
        beforeUpload: (file: File) => {
            handleImport(file);
            return false; // 阻止自动上传
        },
        onRemove: () => {
            setData([]);
            setFileList([]);
        },
        fileList,
    };

    return (
        <div style={{ padding: 20 }}>
            <div style={{ marginBottom: 16, display: "flex", gap: 12 }}>
                <Upload {...uploadProps}>
                    <Button type="primary">Excel 导入</Button>
                </Upload>

                <Button onClick={handleExportData}>Excel 导出数据</Button>
                <Button onClick={handleExportTemplate}>Excel 导出格式文件</Button>
            </div>

            <Table
                bordered
                columns={columns}
                dataSource={data}
                pagination={{ pageSize: 8 }}
            />
        </div>
    );
};

export default ExcelTable;
