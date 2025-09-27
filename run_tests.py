#!/usr/bin/env python3
"""Test runner script for the inventory management system."""

import subprocess
import sys
import os


def install_test_dependencies():
    """Install required test dependencies."""
    dependencies = [
        "pytest>=7.0.0",
        "pytest-asyncio>=0.21.0",
        "httpx>=0.24.0",  # For TestClient
    ]

    print("Installing test dependencies...")
    for dep in dependencies:
        try:
            subprocess.run([sys.executable, "-m", "pip", "install", dep], check=True)
            print(f"✅ Installed {dep}")
        except subprocess.CalledProcessError:
            print(f"❌ Failed to install {dep}")
            return False
    return True


def run_tests(test_type="all", verbose=False):
    """Run tests based on type."""
    if not install_test_dependencies():
        print("❌ Failed to install dependencies")
        return False

    # Build pytest command
    cmd = [sys.executable, "-m", "pytest"]

    if verbose:
        cmd.append("-v")

    # Add coverage if available
    try:
        subprocess.run([sys.executable, "-m", "pip", "show", "pytest-cov"],
                      check=True, capture_output=True)
        cmd.extend(["--cov=app", "--cov-report=term-missing"])
    except subprocess.CalledProcessError:
        print("💡 Tip: Install pytest-cov for coverage reports: pip install pytest-cov")

    # Select tests based on type
    if test_type == "auth":
        cmd.append("app/test/test_auth.py")
    elif test_type == "products":
        cmd.append("app/test/test_products.py")
    elif test_type == "repositories":
        cmd.append("app/test/test_repositories.py")
    elif test_type == "schemas":
        cmd.append("app/test/test_schemas.py")
    elif test_type == "unit":
        cmd.extend(["-m", "unit"])
    elif test_type == "integration":
        cmd.extend(["-m", "integration"])
    else:  # all
        cmd.append("app/test/")

    print(f"Running tests: {' '.join(cmd)}")
    print("-" * 50)

    try:
        result = subprocess.run(cmd, check=False)
        return result.returncode == 0
    except KeyboardInterrupt:
        print("\n🛑 Tests interrupted by user")
        return False
    except Exception as e:
        print(f"❌ Error running tests: {e}")
        return False


def main():
    """Main test runner."""
    import argparse

    parser = argparse.ArgumentParser(description="Run tests for inventory management system")
    parser.add_argument(
        "--type",
        choices=["all", "auth", "products", "repositories", "schemas", "unit", "integration"],
        default="all",
        help="Type of tests to run"
    )
    parser.add_argument("-v", "--verbose", action="store_true", help="Verbose output")
    parser.add_argument("--install-deps", action="store_true", help="Only install dependencies")

    args = parser.parse_args()

    if args.install_deps:
        success = install_test_dependencies()
        sys.exit(0 if success else 1)

    print("🧪 Inventory Management System - Test Runner")
    print("=" * 50)

    success = run_tests(args.type, args.verbose)

    if success:
        print("\n✅ All tests passed!")
    else:
        print("\n❌ Some tests failed!")

    sys.exit(0 if success else 1)


if __name__ == "__main__":
    main()