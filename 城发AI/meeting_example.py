"""
会议室预约信息提取 - 使用示例
"""

from meeting_extractor import extract_meeting_info, format_meeting_info


def main():
    """主函数 - 演示各种使用场景"""
    
    print("=" * 60)
    print("会议室预约信息提取系统 - 使用示例")
    print("=" * 60)
    
    # 示例1：完整信息
    print("\n【示例1】完整的预约信息：")
    input1 = "我要预约明天下午3点在301会议室开项目评审会"
    result1 = extract_meeting_info(input1)
    print(format_meeting_info(result1))
    
    # 示例2：标准日期时间格式
    print("\n【示例2】标准日期时间格式：")
    input2 = "2025-11-01 14:00 在A栋3楼会议室召开季度总结会议"
    result2 = extract_meeting_info(input2)
    print(format_meeting_info(result2))
    
    # 示例3：带引号的主题
    print("\n【示例3】带引号的主题：")
    input3 = "下周一上午10点，第一会议室，主题是"技术分享会""
    result3 = extract_meeting_info(input3)
    print(format_meeting_info(result3))
    
    # 示例4：带关键词的结构化信息
    print("\n【示例4】结构化信息：")
    input4 = "时间：明天15:00-17:00，会议室：B201，内容：项目启动会"
    result4 = extract_meeting_info(input4)
    print(format_meeting_info(result4))
    
    # 示例5：倒装语序
    print("\n【示例5】倒装语序：")
    input5 = "在主楼301室开会，时间是后天上午9点，关于新产品发布"
    result5 = extract_meeting_info(input5)
    print(format_meeting_info(result5))
    
    # 示例6：只提取部分信息
    print("\n【示例6】部分信息缺失：")
    input6 = "明天下午2点开项目会"
    result6 = extract_meeting_info(input6)
    print(format_meeting_info(result6))
    
    # API 使用示例
    print("\n" + "=" * 60)
    print("API 使用示例")
    print("=" * 60)
    
    print("\n直接获取提取结果（字典格式）：")
    input_text = "11月1日下午2点，地点：综合楼5楼会议室，讨论年度计划"
    result = extract_meeting_info(input_text)
    
    print(f"原始输入: {result['raw_input']}")
    print(f"时间: {result['time']}")
    print(f"地点: {result['location']}")
    print(f"主题: {result['topic']}")
    
    # 判断是否所有信息都提取成功
    print("\n信息完整性检查：")
    if all([result['time'], result['location'], result['topic']]):
        print("✓ 所有信息提取成功！")
    else:
        missing = []
        if not result['time']:
            missing.append("时间")
        if not result['location']:
            missing.append("地点")
        if not result['topic']:
            missing.append("主题")
        print(f"✗ 缺少以下信息: {', '.join(missing)}")


if __name__ == "__main__":
    main()
