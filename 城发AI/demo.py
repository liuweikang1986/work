# -*- coding: utf-8 -*-
"""
会议室预约信息提取工具 - 交互式演示
"""
from meeting_extractor import extract_meeting_info, format_meeting_info

def main():
    print("=" * 60)
    print("      会议室预约信息提取工具")
    print("=" * 60)
    print("\n支持的输入格式示例：")
    print("  1. 明天下午3点在301会议室开项目评审会")
    print("  2. 2025-11-01 14:00 在A栋3楼会议室召开季度会议")
    print("  3. 时间：明天15:00，会议室：B201，内容：项目启动会")
    print("\n输入 'quit' 或 'exit' 退出程序")
    print("=" * 60)
    
    while True:
        print("\n请输入会议预约信息：")
        user_input = raw_input("> ").strip()
        
        if not user_input:
            print("输入为空，请重新输入")
            continue
        
        if user_input.lower() in ['quit', 'exit', 'q']:
            print("\n感谢使用！再见！")
            break
        
        # 提取信息
        result = extract_meeting_info(user_input)
        
        # 显示结果
        print("\n" + format_meeting_info(result))
        
        # 检查完整性
        missing = []
        if not result['time']:
            missing.append("时间")
        if not result['location']:
            missing.append("地点")
        if not result['topic']:
            missing.append("主题")
        
        if missing:
            print("\n提示: 未能识别 {}，请确认输入是否完整".format("、".join(missing)))

if __name__ == "__main__":
    main()
