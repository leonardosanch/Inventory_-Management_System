#!/usr/bin/env python3
"""Script para probar JWT authentication"""

import requests
import json

BASE_URL = "http://localhost:8500"

def test_register():
    """Test user registration"""
    print("=== Testing User Registration ===")

    data = {
        "username": "testuser2",
        "email": "test2@example.com",
        "password": "123456"
    }

    response = requests.post(f"{BASE_URL}/api/v1/auth/register", json=data)
    print(f"Status: {response.status_code}")
    try:
        print(f"Response: {response.json()}")
    except:
        print(f"Response text: {response.text}")
    return response.status_code == 201

def test_login():
    """Test login and get JWT token"""
    print("\n=== Testing Login ===")

    data = {
        "username": "testuser",
        "password": "123456"
    }

    response = requests.post(
        f"{BASE_URL}/api/v1/auth/token",
        data=data,  # form data, not json
        headers={"Content-Type": "application/x-www-form-urlencoded"}
    )

    print(f"Status: {response.status_code}")
    try:
        result = response.json()
        print(f"Response: {result}")
    except:
        print(f"Response text: {response.text}")
        return None

    if response.status_code == 200:
        token = result.get("access_token")
        print(f"✅ JWT Token obtained: {token[:50]}...")
        return token
    return None

def test_protected_endpoint(token):
    """Test accessing protected endpoint with JWT"""
    print("\n=== Testing Protected Endpoint ===")

    headers = {"Authorization": f"Bearer {token}"}

    # Test products endpoint (protected)
    response = requests.get(f"{BASE_URL}/api/v1/products/", headers=headers)
    print(f"Status: {response.status_code}")
    print(f"Response: {response.json()}")

if __name__ == "__main__":
    # Test registration
    if test_register():
        print("✅ Registration successful")
    else:
        print("❌ Registration failed, trying login anyway...")

    # Test login
    token = test_login()

    if token:
        print("✅ Login successful")
        # Test protected endpoint
        test_protected_endpoint(token)
    else:
        print("❌ Login failed")