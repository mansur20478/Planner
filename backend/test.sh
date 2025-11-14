#!/bin/bash

echo "Testing OpenAI key..."
curl https://api.openai.com/v1/models \
  -H "Authorization: Bearer $OPENAI_API_KEY"
