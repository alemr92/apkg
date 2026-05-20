from setuptools import setup, find_packages

setup(
    name="apkg",
    version="1.0.0",
    description="APKG - AI Project Knowledge Generator",
    author="Your Name",
    author_email="you@example.com",
    packages=find_packages(),
    python_requires=">=3.10",
    install_requires=[
        "click>=8.1.0",
        "pydantic>=2.0.0",
        "attrs>=23.0.0",
        "rich>=13.0.0",
    ],
    extras_require={
        "dev": [
            "pytest>=7.4.0",
            "pytest-cov>=4.1.0",
            "black>=23.0.0",
            "mkdocs>=1.4.0",
            "mkdocs-material>=9.0.0",
        ]
    },
    entry_points={
        "console_scripts": [
            "apkg=apkg.cli:main",
        ],
    },
)