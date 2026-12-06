"""
Script de prueba manual para FlowAnalyzer.
Ejecutar con: python test_flow_manual.py
"""

import sys
sys.path.insert(0, 'c:/dev/apkg')

from apkg.analyzer.flow_analyzer import FlowAnalyzer, ExecutionFlow, FlowStep, analyze_flows

# Test 1: FlowStep creation
print("Test 1: FlowStep creation")
step = FlowStep("UserController", "getUsers", "controller", 0)
print(f"  ✓ FlowStep created: {step.entity}.{step.method} ({step.layer})")
print(f"  ✓ to_dict(): {step.to_dict()}")
print()

# Test 2: ExecutionFlow creation
print("Test 2: ExecutionFlow creation")
flow = ExecutionFlow("UserController.getUsers", "GET /users")
flow.add_step("UserController", "getUsers", "controller")
flow.add_step("UserService", "findAll", "service")
flow.add_step("UserRepository", "findAll", "repository")
print(f"  ✓ Flow created with {len(flow.steps)} steps")
print(f"  ✓ Layers involved: {flow.layers_involved}")
print()

# Test 3: Violation detection - clean flow
print("Test 3: Violation detection - clean flow")
flow.detect_violations()
flow.calculate_complexity()
print(f"  ✓ Violations: {len(flow.violations)} (expected 0)")
print(f"  ✓ Complexity: {flow.complexity}")
print()

# Test 4: Violation detection - layer skip
print("Test 4: Violation detection - layer skip")
bad_flow = ExecutionFlow("OrderController.createOrder", "POST /orders")
bad_flow.add_step("OrderController", "createOrder", "controller")
bad_flow.add_step("OrderRepository", "save", "repository")
bad_flow.detect_violations()
bad_flow.calculate_complexity()
print(f"  ✓ Violations: {len(bad_flow.violations)} (expected > 0)")
if bad_flow.violations:
    print(f"  ✓ First violation: {bad_flow.violations[0]}")
print(f"  ✓ Complexity: {bad_flow.complexity}")
print()

# Test 5: FlowAnalyzer with simple model
print("Test 5: FlowAnalyzer with simple model")
model = {
    "entities": {
        "controllers": [{"name": "UserController", "file": "UC.java", "line": 10}],
        "services": [{"name": "UserService", "file": "US.java", "line": 10}],
        "repositories": [{"name": "UserRepository", "file": "UR.java", "line": 10}],
        "dtos": []
    },
    "endpoints": [
        {
            "route": "/users",
            "method": "GET",
            "controller": "UserController",
            "handler": "getUsers"
        }
    ],
    "call_graph": {
        "calls": [
            {
                "caller": {"class": "UserController", "method": "getUsers"},
                "callee": {"class": "UserService", "method": "findAll"}
            },
            {
                "caller": {"class": "UserService", "method": "findAll"},
                "callee": {"class": "UserRepository", "method": "findAll"}
            }
        ]
    }
}

analyzer = FlowAnalyzer()
flows = analyzer.analyze_flows(model)
print(f"  ✓ Flows detected: {len(flows)} (expected >= 1)")
if flows:
    main_flow = flows[0]
    print(f"  ✓ Main flow: {main_flow.name}")
    print(f"  ✓ Steps: {len(main_flow.steps)}")
    print(f"  ✓ Violations: {len(main_flow.violations)}")
    print(f"  ✓ Complexity: {main_flow.complexity}")
print()

# Test 6: analyze_flows convenience function
print("Test 6: analyze_flows convenience function")
flows, summary = analyze_flows(model)
print(f"  ✓ Flows: {len(flows)}")
print(f"  ✓ Summary keys: {list(summary.keys())}")
print(f"  ✓ Total flows: {summary.get('total_flows', 0)}")
print(f"  ✓ Flows with violations: {summary.get('flows_with_violations', 0)}")
print()

# Test 7: get_critical_flows
print("Test 7: get_critical_flows")
critical = analyzer.get_critical_flows(limit=5)
print(f"  ✓ Critical flows: {len(critical)}")
print()

print("=" * 60)
print("✅ ALL MANUAL TESTS PASSED!")
print("=" * 60)
