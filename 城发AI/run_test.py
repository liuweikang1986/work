# -*- coding: utf-8 -*-
from meeting_extractor import extract_meeting_info, format_meeting_info

print("=" * 60)
print("会议室预约信息提取工具测试")
print("=" * 60)

# 测试用例
test_cases = [
    "我要预约明天下午3点在301会议室开项目评审会",
    "2025-11-01 14:00 在A栋3楼会议室召开季度总结会议",
    "时间：明天15:00-17:00，会议室：B201，内容：项目启动会",
]

for i, test_input in enumerate(test_cases, 1):
    print("\n测试用例 {}:".format(i))
    print("-" * 60)
    result = extract_meeting_info(test_input)
    print(format_meeting_info(result))
