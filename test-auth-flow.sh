#!/bin/bash

API="http://localhost:8080"

echo "Registering user..."
USERNAME="user_$(date +%s)"
REGISTER_RESP=$(curl -s -X POST "$API/auth/register" \
-H "Content-Type: application/json" \
-d "{\"username\":\"$USERNAME\",\"email\":\"$USERNAME@example.com\",\"password\":\"Test@1234\"}")

echo "$REGISTER_RESP"

echo "Logging in..."
LOGIN_RESP=$(curl -s -X POST "$API/auth/login" \
-H "Content-Type: application/json" \
-d "{\"username\":\"$USERNAME\",\"password\":\"Test@1234\"}")

echo "$LOGIN_RESP"

ACCESS_TOKEN=$(echo "$LOGIN_RESP" | jq -r '.access_token')
REFRESH_TOKEN=$(echo "$LOGIN_RESP" | jq -r '.refresh_token')

echo "Access token captured:"
echo "$ACCESS_TOKEN"

echo "Accessing profile..."
curl -s -X GET "$API/api/profile" \
-H "Authorization: Bearer $ACCESS_TOKEN"
echo "\n"

echo "Refreshing token..."
REFRESH_RESP=$(curl -s -X POST "$API/auth/refresh" \
-H "Content-Type: application/json" \
-d "{\"refresh_token\":\"$REFRESH_TOKEN\"}")

echo "$REFRESH_RESP"

NEW_ACCESS=$(echo "$REFRESH_RESP" | jq -r '.access_token')

echo "Accessing profile again..."
curl -s -X GET "$API/api/profile" \
-H "Authorization: Bearer $NEW_ACCESS"
echo "\n"

echo "Logging out..."
curl -i -X POST "$API/auth/logout" \
-H "Content-Type: application/json" \
-d "{\"refresh_token\":\"$REFRESH_TOKEN\"}"

echo "\nFlow completed!"
