#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
病历生成脚本（API调用版本）
功能：根据传入的参数替换Word文档中的占位符，并转换为PDF
"""

from docx import Document
from docx.shared import Inches, Cm
from docx2pdf import convert
import re
import os
import sys
import json
import requests
import tempfile
from datetime import datetime
from urllib.parse import urlparse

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
    '{M}': '医嘱'
}

def download_image(image_url, base_url=''):
    """
    下载图片到临时文件
    
    Args:
        image_url: 图片URL（相对路径或绝对路径）
        base_url: 基础URL（如果image_url是相对路径）
    
    Returns:
        str: 临时文件路径，失败返回None
    """
    try:
        # 构建完整URL
        if image_url.startswith('http://') or image_url.startswith('https://'):
            full_url = image_url
        else:
            # 如果是相对路径，需要添加base_url
            if base_url and not image_url.startswith('/'):
                full_url = base_url.rstrip('/') + '/' + image_url.lstrip('/')
            elif base_url:
                full_url = base_url.rstrip('/') + image_url
            else:
                # 如果没有base_url，尝试作为本地文件路径
                if os.path.exists(image_url):
                    return image_url
                return None
        
        # 下载图片
        response = requests.get(full_url, timeout=10)
        response.raise_for_status()
        
        # 保存到临时文件
        temp_file = tempfile.NamedTemporaryFile(delete=False, suffix='.jpg')
        temp_file.write(response.content)
        temp_file.close()
        
        return temp_file.name
    except Exception as e:
        print(f"[警告] 下载图片失败 {image_url}: {str(e)}", file=sys.stderr)
        return None

def replace_text_in_paragraph(paragraph, replacements, image_urls=None, base_url='', image_inserted_flag=None):
    """
    替换段落中的占位符，如果是图片占位符则插入图片
    
    Args:
        paragraph: docx段落对象
        replacements: 替换字典，格式为 {'{A}': '实际值', ...}
        image_urls: 图片URL列表（用于{V}占位符）
        base_url: 基础URL（用于下载图片）
        image_inserted_flag: 图片是否已插入的标志（列表，用于传递引用）
    """
    if not paragraph.text:
        # 如果段落为空，检查是否需要插入图片
        if image_urls and '{V}' in str(replacements) and image_inserted_flag and not image_inserted_flag[0]:
            # 在空段落中插入图片（只在第一次找到时插入）
            # 使用较小的图片尺寸（1厘米宽度和高度），避免影响布局和导致错位
            for img_url in image_urls:
                temp_img_path = download_image(img_url, base_url)
                if temp_img_path:
                    try:
                        paragraph.add_run().add_picture(temp_img_path, width=Cm(1), height=Cm(1))
                        # 删除临时文件
                        os.unlink(temp_img_path)
                        image_inserted_flag[0] = True  # 标记图片已插入
                    except Exception as e:
                        print(f"[警告] 插入图片失败: {str(e)}", file=sys.stderr)
        return
    
    # 获取段落的所有runs（文本片段）
    runs = paragraph.runs
    if not runs:
        return
    
    # 合并所有runs的文本
    full_text = ''.join([run.text for run in runs])
    
    # 检查是否包含需要替换的占位符
    has_placeholder = False
    placeholder_to_replace = None
    for placeholder in replacements.keys():
        if placeholder in full_text:
            has_placeholder = True
            placeholder_to_replace = placeholder
            break
    
    if not has_placeholder:
        return
    
    # 特殊处理图片占位符 {V}
    if placeholder_to_replace == '{V}' and image_urls:
        # 只在第一次找到 {V} 时插入图片
        if image_inserted_flag and not image_inserted_flag[0]:
            # 保留占位符前后的文本，只替换 {V} 占位符
            # 找到 {V} 在文本中的位置
            placeholder_pos = full_text.find('{V}')
            text_before = full_text[:placeholder_pos] if placeholder_pos >= 0 else ''
            text_after = full_text[placeholder_pos + 3:] if placeholder_pos >= 0 else ''
            
            # 先清除所有文本
            for run in runs:
                run.text = ''
            
            # 插入占位符前的文本（如果有）
            if text_before:
                runs[0].text = text_before
            
            # 插入图片（使用较小的尺寸，避免影响排版）
            # 图片和文本不能在同一run中，需要创建新的run
            image_inserted = False
            for idx, img_url in enumerate(image_urls):
                temp_img_path = download_image(img_url, base_url)
                if temp_img_path:
                    try:
                        # 使用较小的图片尺寸（1厘米宽度和高度），避免影响布局和导致错位
                        # 创建新的run来插入图片
                        if text_before:
                            # 如果前面有文本，创建新run插入图片
                            paragraph.add_run().add_picture(temp_img_path, width=Cm(1), height=Cm(1))
                        else:
                            # 如果前面没有文本，使用第一个run插入图片
                            runs[0].add_picture(temp_img_path, width=Cm(1), height=Cm(1))
                        # 删除临时文件
                        os.unlink(temp_img_path)
                        image_inserted = True
                    except Exception as e:
                        print(f"[警告] 插入图片失败: {str(e)}", file=sys.stderr)
                        # 尝试删除临时文件
                        try:
                            os.unlink(temp_img_path)
                        except:
                            pass
            
            # 插入占位符后的文本（如果有）
            if text_after:
                paragraph.add_run(text_after)
            
            # 标记图片已插入
            if image_inserted and image_inserted_flag:
                image_inserted_flag[0] = True
            
            # 如果图片插入失败，显示文本（如果有的话）
            if not image_inserted:
                # 恢复原始文本，只替换 {V} 为空
                runs[0].text = text_before + text_after
        else:
            # 如果图片已经插入过，只替换 {V} 占位符为空，保留其他文本
            new_text = full_text.replace('{V}', '')
            runs[0].text = new_text
            for run in runs[1:]:
                run.text = ''
    else:
        # 执行文本替换
        new_text = full_text
        for placeholder, value in replacements.items():
            if placeholder != '{V}':  # {V}已经特殊处理
                new_text = new_text.replace(placeholder, str(value))
        
        # 如果文本有变化，更新第一个run，清除其他runs
        if new_text != full_text:
            runs[0].text = new_text
            for run in runs[1:]:
                run.text = ''

def replace_text_in_table(table, replacements, image_urls=None, base_url='', image_inserted_flag=None):
    """
    替换表格中的占位符
    
    Args:
        table: docx表格对象
        replacements: 替换字典
        image_urls: 图片URL列表
        base_url: 基础URL
        image_inserted_flag: 图片是否已插入的标志（列表，用于传递引用）
    """
    for row in table.rows:
        for cell in row.cells:
            # 处理单元格中的段落
            for paragraph in cell.paragraphs:
                replace_text_in_paragraph(paragraph, replacements, image_urls, base_url, image_inserted_flag)

def replace_placeholders(template_path, replacements, output_path, image_urls=None, base_url=''):
    """
    替换Word文档中的占位符
    
    Args:
        template_path: 模板文件路径
        replacements: 替换字典，格式为 {'{A}': '实际值', ...}
        output_path: 输出文件路径
        image_urls: 图片URL列表（用于{V}占位符）
        base_url: 基础URL（用于下载图片）
    
    Returns:
        bool: 是否成功
    """
    try:
        # 打开模板文档
        doc = Document(template_path)
        
        # 图片插入标志（使用列表以便在函数间传递引用）
        image_inserted_flag = [False]
        
        # 替换段落中的占位符
        for paragraph in doc.paragraphs:
            replace_text_in_paragraph(paragraph, replacements, image_urls, base_url, image_inserted_flag)
        
        # 替换表格中的占位符
        for table in doc.tables:
            replace_text_in_table(table, replacements, image_urls, base_url, image_inserted_flag)
        
        # 替换页眉中的占位符
        for section in doc.sections:
            for paragraph in section.header.paragraphs:
                replace_text_in_paragraph(paragraph, replacements, image_urls, base_url, image_inserted_flag)
            
            # 替换页脚中的占位符
            for paragraph in section.footer.paragraphs:
                replace_text_in_paragraph(paragraph, replacements, image_urls, base_url, image_inserted_flag)
        
        # 保存新文档
        doc.save(output_path)
        return True
        
    except FileNotFoundError:
        print(f"[错误] 找不到模板文件: {template_path}", file=sys.stderr)
        return False
    except Exception as e:
        print(f"[错误] 替换过程中出错: {str(e)}", file=sys.stderr)
        import traceback
        traceback.print_exc(file=sys.stderr)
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
        convert(docx_path, pdf_path)
        
        # 检查PDF文件是否真的生成了（即使有异常，文件可能已经生成）
        if os.path.exists(pdf_path) and os.path.getsize(pdf_path) > 0:
            return True
        else:
            print(f"[错误] PDF文件未生成或文件大小为0", file=sys.stderr)
            return False
            
    except Exception as e:
        # Windows上使用COM对象时，Quit()可能会失败，但转换可能已经完成
        # 检查PDF文件是否存在
        if os.path.exists(pdf_path) and os.path.getsize(pdf_path) > 0:
            return True
        else:
            print(f"[错误] PDF转换失败: {str(e)}", file=sys.stderr)
            return False

def main():
    """
    主函数
    从命令行参数读取JSON数据
    """
    try:
        # 从命令行参数读取JSON数据
        if len(sys.argv) < 2:
            print(json.dumps({
                'success': False,
                'message': '缺少参数：需要传入JSON数据'
            }), file=sys.stderr)
            sys.exit(1)
        
        # 解析JSON参数
        params = json.loads(sys.argv[1])
        
        template_path = params.get('template_path')
        replacements = params.get('replacements', {})
        output_docx_path = params.get('output_docx_path')
        output_pdf_path = params.get('output_pdf_path')
        image_urls = params.get('image_urls', [])  # 图片URL列表
        base_url = params.get('base_url', '')  # 基础URL
        
        if not template_path or not output_docx_path or not output_pdf_path:
            print(json.dumps({
                'success': False,
                'message': '缺少必要参数：template_path, output_docx_path, output_pdf_path'
            }), file=sys.stderr)
            sys.exit(1)
        
        # 检查模板文件是否存在
        if not os.path.exists(template_path):
            print(json.dumps({
                'success': False,
                'message': f'模板文件不存在: {template_path}'
            }), file=sys.stderr)
            sys.exit(1)
        
        # 执行替换（包含图片插入）
        if not replace_placeholders(template_path, replacements, output_docx_path, image_urls, base_url):
            print(json.dumps({
                'success': False,
                'message': 'Word文档生成失败'
            }), file=sys.stderr)
            sys.exit(1)
        
        # 转换为PDF
        if not convert_to_pdf(output_docx_path, output_pdf_path):
            print(json.dumps({
                'success': False,
                'message': 'PDF转换失败'
            }), file=sys.stderr)
            sys.exit(1)
        
        # 删除临时Word文件
        try:
            if os.path.exists(output_docx_path):
                os.remove(output_docx_path)
        except Exception as e:
            print(f"[警告] 删除临时Word文件失败: {str(e)}", file=sys.stderr)
        
        # 输出成功结果
        print(json.dumps({
            'success': True,
            'message': 'PDF生成成功',
            'pdf_path': output_pdf_path
        }))
        
    except json.JSONDecodeError as e:
        print(json.dumps({
            'success': False,
            'message': f'JSON解析失败: {str(e)}'
        }), file=sys.stderr)
        sys.exit(1)
    except Exception as e:
        print(json.dumps({
            'success': False,
            'message': f'处理失败: {str(e)}'
        }), file=sys.stderr)
        import traceback
        traceback.print_exc(file=sys.stderr)
        sys.exit(1)

if __name__ == "__main__":
    main()

