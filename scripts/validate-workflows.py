#!/usr/bin/env python3
"""
Validate GitHub Actions workflow files for syntax errors.

Usage:
    python scripts/validate-workflows.py
"""

import sys
import yaml
from pathlib import Path
from typing import List, Tuple


def validate_workflow(workflow_path: Path) -> Tuple[bool, str]:
    """
    Validate a single workflow YAML file.
    
    Args:
        workflow_path: Path to workflow file
        
    Returns:
        (success, message) tuple
    """
    try:
        with open(workflow_path, 'r', encoding='utf-8') as f:
            data = yaml.safe_load(f)
        
        # Basic structure checks
        if not isinstance(data, dict):
            return False, "Root element must be a dictionary"
        
        # Check required top-level keys
        if 'name' not in data:
            return False, "Missing required 'name' key"
        
        # Check for 'on' key (can be parsed as True boolean in YAML)
        if 'on' not in data and True not in data:
            return False, "Missing required 'on' key"
        
        if 'jobs' not in data:
            return False, "Missing required 'jobs' key"
        
        # Check jobs structure
        if not isinstance(data['jobs'], dict):
            return False, "'jobs' must be a dictionary"
        
        if not data['jobs']:
            return False, "'jobs' dictionary is empty"
        
        # Validate each job
        for job_name, job_config in data['jobs'].items():
            if not isinstance(job_config, dict):
                return False, f"Job '{job_name}' must be a dictionary"
            
            if 'runs-on' not in job_config:
                return False, f"Job '{job_name}' missing required 'runs-on' key"
            
            if 'steps' not in job_config:
                return False, f"Job '{job_name}' missing required 'steps' key"
            
            if not isinstance(job_config['steps'], list):
                return False, f"Job '{job_name}' 'steps' must be a list"
        
        return True, "Valid workflow"
        
    except yaml.YAMLError as e:
        return False, f"YAML syntax error: {e}"
    except Exception as e:
        return False, f"Validation error: {e}"


def validate_all_workflows() -> List[Tuple[Path, bool, str]]:
    """
    Validate all workflow files in .github/workflows/
    
    Returns:
        List of (path, success, message) tuples
    """
    workflows_dir = Path(__file__).parent.parent / '.github' / 'workflows'
    
    if not workflows_dir.exists():
        return [(workflows_dir, False, "Workflows directory does not exist")]
    
    results = []
    
    for workflow_file in workflows_dir.glob('*.yml'):
        success, message = validate_workflow(workflow_file)
        results.append((workflow_file, success, message))
    
    for workflow_file in workflows_dir.glob('*.yaml'):
        success, message = validate_workflow(workflow_file)
        results.append((workflow_file, success, message))
    
    return results


if __name__ == '__main__':
    print("🔍 Validating GitHub Actions workflows...")
    print()
    
    results = validate_all_workflows()
    
    if not results:
        print("⚠️  No workflow files found")
        sys.exit(1)
    
    all_valid = True
    
    for workflow_path, success, message in results:
        status = "✅" if success else "❌"
        print(f"{status} {workflow_path.name}: {message}")
        
        if not success:
            all_valid = False
    
    print()
    
    if all_valid:
        print(f"✅ All {len(results)} workflow(s) are valid!")
        sys.exit(0)
    else:
        failed_count = sum(1 for _, success, _ in results if not success)
        print(f"❌ {failed_count} workflow(s) failed validation")
        sys.exit(1)
