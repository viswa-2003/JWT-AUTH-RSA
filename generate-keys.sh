#!/bin/bash

mkdir -p keys

openssl genrsa -out keys/private.pem 2048
openssl rsa -in keys/private.pem -pubout -out keys/public.pem

echo "RSA-2048 keys generated in keys/"
