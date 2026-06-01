#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
病历模板替换脚本
功能：替换Word文档中的占位符，并转换为PDF
"""

from docx import Document
from docx2pdf import convert
import re
import os
from datetime import datetime
import sys

# 占位符映射字典
PLACEHOLDER_MAPPING = {
    '{A}': '患者姓名',
    '{B}': '患者性别',
    '{C}': '患者年龄',
    '{D}': '医师名字',
    '{E}': '就诊日期',
    '{F}': '主诉',
    '{G}': '现病史',
    '{H}': '检查内容',
    '{I}': '辅助检查',
    '{J}': '诊断',
    '{K}': '治疗方案',
    '{L}': '治疗',
    '{M}': '医嘱',
    '{N}': '影像'
}

def replace_text_in_paragraph(paragraph, replacements):
    """
    替换段落中的占位符
    
    Args:
        paragraph: docx段落对象
        replacements: 替换字典，格式为 {'{A}': '实际值', ...}
    """
    if not paragraph.text:
        return
    
    # 获取段落的所有runs（文本片段）
    runs = paragraph.runs
    if not runs:
        return
    
    # 合并所有runs的文本
    full_text = ''.join([run.text for run in runs])
    
    # 检查是否包含需要替换的占位符
    has_placeholder = False
    for placeholder in replacements.keys():
        if placeholder in full_text:
            has_placeholder = True
            break
    
    if not has_placeholder:
        return
    
    # 执行替换
    new_text = full_text
    for placeholder, value in replacements.items():
        new_text = new_text.replace(placeholder, str(value))
    
    # 如果文本有变化，更新第一个run，清除其他runs
    if new_text != full_text:
        runs[0].text = new_text
        for run in runs[1:]:
            run.text = ''

def replace_text_in_table(table, replacements):
    """
    替换表格中的占位符
    
    Args:
        table: docx表格对象
        replacements: 替换字典
    """
    for row in table.rows:
        for cell in row.cells:
            # 处理单元格中的段落
            for paragraph in cell.paragraphs:
                replace_text_in_paragraph(paragraph, replacements)

def replace_placeholders(template_path, replacements, output_path):
    """
    替换Word文档中的占位符
    
    Args:
        template_path: 模板文件路径
        replacements: 替换字典，格式为 {'{A}': '实际值', ...}
        output_path: 输出文件路径
    
    Returns:
        bool: 是否成功
    """
    try:
        # 打开模板文档
        doc = Document(template_path)
        
        # 替换段落中的占位符
        for paragraph in doc.paragraphs:
            replace_text_in_paragraph(paragraph, replacements)
        
        # 替换表格中的占位符
        for table in doc.tables:
            replace_text_in_table(table, replacements)
        
        # 替换页眉中的占位符
        for section in doc.sections:
            for paragraph in section.header.paragraphs:
                replace_text_in_paragraph(paragraph, replacements)
            
            # 替换页脚中的占位符
            for paragraph in section.footer.paragraphs:
                replace_text_in_paragraph(paragraph, replacements)
        
        # 保存新文档
        doc.save(output_path)
        print(f"[成功] 已生成Word文档: {output_path}")
        return True
        
    except FileNotFoundError:
        print(f"[错误] 找不到模板文件: {template_path}")
        return False
    except Exception as e:
        print(f"[错误] 替换过程中出错: {str(e)}")
        import traceback
        traceback.print_exc()
        return False

def convert_to_pdf(docx_path, pdf_path):
    """
    将Word文档转换为PDF
    
    Args:
        docx_path: Word文档路径
        pdf_path: PDF输出路径
    
    Returns:
        bool: 是否成功
    """
    try:
        print(f"[信息] 正在转换为PDF: {pdf_path}")
        convert(docx_path, pdf_path)
        
        # 检查PDF文件是否真的生成了（即使有异常，文件可能已经生成）
        if os.path.exists(pdf_path) and os.path.getsize(pdf_path) > 0:
            print(f"[成功] 已生成PDF文档: {pdf_path}")
            return True
        else:
            print(f"[错误] PDF文件未生成或文件大小为0")
            return False
            
    except Exception as e:
        # Windows上使用COM对象时，Quit()可能会失败，但转换可能已经完成
        # 检查PDF文件是否存在
        if os.path.exists(pdf_path) and os.path.getsize(pdf_path) > 0:
            print(f"[成功] PDF转换完成（忽略关闭Word时的错误）: {pdf_path}")
            print(f"[提示] 转换过程中出现警告: {str(e)}")
            return True
        else:
            print(f"[错误] PDF转换失败: {str(e)}")
            print("[提示] 请确保已安装Microsoft Word或LibreOffice（Windows系统需要）")
            import traceback
            traceback.print_exc()
            return False

def get_placeholder_values():
    """
    获取占位值（示例数据）
    
    Returns:
        dict: 替换字典，包含所有占位符的示例值
    """
    # 使用当前日期作为就诊日期
    current_date = datetime.now().strftime("%Y年%m月%d日")
    
    # 定义占位值
    replacements = {
        '{A}': '张三',                    # 患者姓名
        '{B}': '男',                      # 患者性别
        '{C}': '35',                      # 患者年龄
        '{D}': '李医生',                  # 医师名字
        '{E}': current_date,              # 就诊日期
        '{F}': '牙痛3天',                 # 主诉
        '{G}': '患者3天前开始出现牙痛，疼痛逐渐加重，影响进食。',  # 现病史
        '{H}': '口腔检查：右上第一磨牙可见龋洞，叩痛（+），冷热刺激痛（+）。',  # 检查内容
        '{I}': 'X线片显示：右上第一磨牙根尖周阴影。',  # 辅助检查
        '{J}': '右上第一磨牙慢性根尖周炎',  # 诊断
        '{K}': '根管治疗',                # 治疗方案
        '{L}': '已完成根管预备，下次复诊进行根管充填。',  # 治疗
        '{M}': '注意口腔卫生，避免用患侧咀嚼，按时复诊。',  # 医嘱
        '{N}': 'X线片已拍摄，根尖周阴影明显。'  # 影像
    }
    
    return replacements

def main():
    """
    主函数
    """
    template_path = "病历模板.docx"
    
    # 检查模板文件是否存在
    if not os.path.exists(template_path):
        print(f"[错误] 模板文件不存在: {template_path}")
        return
    
    # 获取占位值
    replacements = get_placeholder_values()
    
    # 显示将要替换的内容
    print("=" * 60)
    print("病历模板填充（使用占位值）")
    print("=" * 60)
    print("\n替换内容预览：")
    print("-" * 60)
    for placeholder, value in sorted(replacements.items()):
        description = PLACEHOLDER_MAPPING.get(placeholder, placeholder)
        print(f"  {description} ({placeholder}): {value}")
    
    # 生成输出文件名
    patient_name = replacements.get('{A}', '患者')
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    output_docx = f"病历_{patient_name}_{timestamp}.docx"
    output_pdf = f"病历_{patient_name}_{timestamp}.pdf"
    
    # 执行替换
    print("\n" + "=" * 60)
    print("开始处理...")
    print("=" * 60)
    
    if replace_placeholders(template_path, replacements, output_docx):
        # 转换为PDF
        if convert_to_pdf(output_docx, output_pdf):
            print("\n" + "=" * 60)
            print("处理完成！")
            print("=" * 60)
            print(f"Word文档: {output_docx}")
            print(f"PDF文档: {output_pdf}")
        else:
            print(f"\n[提示] Word文档已生成，但PDF转换失败")
            print(f"Word文档: {output_docx}")
    else:
        print("\n[错误] 处理失败")

if __name__ == "__main__":
    main()

