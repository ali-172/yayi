#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
探索病历模板文档结构
识别所有占位符及其位置
"""

from docx import Document
import re

def explore_template(template_path):
    """
    探索Word文档模板，找出所有占位符
    
    Args:
        template_path: Word文档路径
    """
    try:
        doc = Document(template_path)
        
        print("=" * 60)
        print("病历模板文档结构分析")
        print("=" * 60)
        
        # 占位符模式：{A}到{N}
        placeholder_pattern = re.compile(r'\{[A-N]\}')
        
        found_placeholders = set()
        placeholder_locations = []
        
        # 遍历所有段落
        print("\n【段落分析】")
        para_count = 0
        for para_idx, paragraph in enumerate(doc.paragraphs):
            text = paragraph.text
            # 跳过空段落
            if not text.strip():
                continue
            
            para_count += 1
            matches = placeholder_pattern.findall(text)
            
            if matches:
                found_placeholders.update(matches)
                placeholder_locations.append({
                    'type': 'paragraph',
                    'index': para_idx,
                    'text': text[:100] + ('...' if len(text) > 100 else ''),
                    'placeholders': matches
                })
                print(f"段落 {para_idx + 1}: {matches}")
                print(f"  完整内容: {text}")
            else:
                # 显示非空段落（用于调试）
                print(f"段落 {para_idx + 1}: (无占位符)")
                print(f"  内容: {text[:60]}...")
        
        print(f"\n总段落数: {len(doc.paragraphs)}, 非空段落数: {para_count}")
        
        # 遍历所有表格
        print("\n【表格分析】")
        for table_idx, table in enumerate(doc.tables):
            print(f"\n表格 {table_idx + 1} (共 {len(table.rows)} 行, {len(table.columns)} 列):")
            for row_idx, row in enumerate(table.rows):
                for col_idx, cell in enumerate(row.cells):
                    # 获取单元格的完整文本
                    text = cell.text
                    
                    # 也检查单元格内每个段落的文本（更详细）
                    cell_paragraphs = []
                    for para in cell.paragraphs:
                        para_text = para.text
                        if para_text.strip():
                            cell_paragraphs.append(para_text)
                            # 在段落级别查找占位符
                            para_matches = placeholder_pattern.findall(para_text)
                            if para_matches:
                                found_placeholders.update(para_matches)
                                placeholder_locations.append({
                                    'type': 'table_paragraph',
                                    'table_index': table_idx,
                                    'row': row_idx,
                                    'col': col_idx,
                                    'text': para_text[:100] + ('...' if len(para_text) > 100 else ''),
                                    'placeholders': para_matches
                                })
                    
                    # 在单元格级别查找占位符
                    matches = placeholder_pattern.findall(text)
                    if matches:
                        found_placeholders.update(matches)
                        placeholder_locations.append({
                            'type': 'table',
                            'table_index': table_idx,
                            'row': row_idx,
                            'col': col_idx,
                            'text': text[:100] + ('...' if len(text) > 100 else ''),
                            'placeholders': matches
                        })
                        print(f"  行 {row_idx + 1}, 列 {col_idx + 1}: {matches}")
                        print(f"    完整内容: {text}")
                    
                    # 即使没有占位符，也显示非空单元格内容（用于调试）
                    elif text.strip():
                        print(f"  行 {row_idx + 1}, 列 {col_idx + 1}: (无占位符)")
                        print(f"    内容: {text[:60]}...")
        
        # 检查页眉页脚
        print("\n【页眉页脚分析】")
        for section in doc.sections:
            # 页眉
            header = section.header
            for para in header.paragraphs:
                text = para.text
                matches = placeholder_pattern.findall(text)
                if matches:
                    found_placeholders.update(matches)
                    placeholder_locations.append({
                        'type': 'header',
                        'text': text[:100] + ('...' if len(text) > 100 else ''),
                        'placeholders': matches
                    })
                    print(f"页眉: {matches}")
                    print(f"  内容: {text}")
            
            # 页脚
            footer = section.footer
            for para in footer.paragraphs:
                text = para.text
                matches = placeholder_pattern.findall(text)
                if matches:
                    found_placeholders.update(matches)
                    placeholder_locations.append({
                        'type': 'footer',
                        'text': text[:100] + ('...' if len(text) > 100 else ''),
                        'placeholders': matches
                    })
                    print(f"页脚: {matches}")
                    print(f"  内容: {text}")
        
        # 汇总信息
        print("\n" + "=" * 60)
        print("【占位符汇总】")
        print("=" * 60)
        sorted_placeholders = sorted(found_placeholders)
        print(f"发现的占位符总数: {len(found_placeholders)}")
        print(f"占位符列表: {', '.join(sorted_placeholders)}")
        
        # 检查是否所有预期的占位符都存在
        expected_placeholders = [f'{{{chr(65+i)}}}' for i in range(14)]  # {A}到{N}
        missing_placeholders = set(expected_placeholders) - found_placeholders
        extra_placeholders = found_placeholders - set(expected_placeholders)
        
        if missing_placeholders:
            print(f"\n[警告] 未找到的占位符: {', '.join(sorted(missing_placeholders))}")
        if extra_placeholders:
            print(f"\n[警告] 意外的占位符: {', '.join(sorted(extra_placeholders))}")
        
        print(f"\n占位符出现位置总数: {len(placeholder_locations)}")
        
        return {
            'found_placeholders': sorted_placeholders,
            'locations': placeholder_locations,
            'missing': sorted(missing_placeholders) if missing_placeholders else [],
            'extra': sorted(extra_placeholders) if extra_placeholders else []
        }
        
    except FileNotFoundError:
        print(f"[错误] 找不到文件 '{template_path}'")
        return None
    except Exception as e:
        print(f"[错误] {str(e)}")
        import traceback
        traceback.print_exc()
        return None

if __name__ == "__main__":
    template_path = "病历模板.docx"
    result = explore_template(template_path)
    
    if result:
        print("\n" + "=" * 60)
        print("探索完成！")
        print("=" * 60)
        
        # 额外：显示文档中所有可能的占位符格式
        print("\n【文档内容预览（查找所有可能的占位符）】")
        try:
            doc = Document(template_path)
            all_text = []
            for para in doc.paragraphs:
                if para.text.strip():
                    all_text.append(para.text)
            for table in doc.tables:
                for row in table.rows:
                    for cell in row.cells:
                        if cell.text.strip():
                            all_text.append(cell.text)
            
            # 查找所有包含大括号的内容（包括全角字符）
            brace_pattern = re.compile(r'\{[^}]+\}')
            fullwidth_brace_pattern = re.compile(r'[｛][^｝]+[｝]')  # 全角大括号
            found_any = False
            print(f"\n总共找到 {len(all_text)} 个非空文本块")
            for idx, text in enumerate(all_text[:30]):  # 显示前30个
                brace_matches = brace_pattern.findall(text)
                fullwidth_matches = fullwidth_brace_pattern.findall(text)
                if brace_matches or fullwidth_matches:
                    found_any = True
                    if brace_matches:
                        print(f"\n文本块 {idx + 1} - 发现半角大括号: {brace_matches}")
                    if fullwidth_matches:
                        print(f"\n文本块 {idx + 1} - 发现全角大括号: {fullwidth_matches}")
                    print(f"  完整内容: {text}")
                    # 显示字符编码信息
                    if '{' in text or '}' in text:
                        print(f"  包含半角大括号")
                    if '｛' in text or '｝' in text:
                        print(f"  包含全角大括号")
            
            if not found_any:
                print("\n未发现任何大括号格式的占位符")
                print("\n显示前10个文本块内容（用于调试）:")
                for idx, text in enumerate(all_text[:10]):
                    print(f"  [{idx + 1}] {text[:80]}...")
        except Exception as e:
            print(f"[错误] 无法读取文档进行额外分析: {str(e)}")

