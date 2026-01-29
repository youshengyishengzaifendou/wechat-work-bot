#!/bin/bash
# 企业微信AI机器人测试脚本

echo "================================"
echo "企业微信AI机器人API测试"
echo "================================"
echo ""

echo "1. 测试健康检查..."
curl -s http://localhost:3001/api/health | python -m json.tool
echo -e "\n"

echo "2. 测试消息处理（模拟企业微信消息）..."
curl -s -X POST http://localhost:3001/api/test/send \
  -H "Content-Type: application/json" \
  -d '{
    "from_wxid": "test_user_001",
    "content": "你好，请介绍一下你自己"
  }' | python -m json.tool

echo -e "\n测试完成！"
