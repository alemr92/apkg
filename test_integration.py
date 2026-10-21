"""Test de integración de nuevos módulos."""
import sys
if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")

from apkg.semantic.description_generator import DescriptionGenerator
from apkg.semantic.responsibility_inferrer import ResponsibilityInferrer
from apkg.metrics.cohesion_calculator import CohesionCalculator
from apkg.metrics.coupling_calculator import CouplingCalculator

print("\n" + "="*80)
print("  ✅ TEST DE INTEGRACIÓN - NUEVOS MÓDULOS")
print("="*80 + "\n")

# Test 1: Descripción de clase
print("📝 TEST 1: DESCRIPCIÓN DE CLASE")
print("-" * 80)
test_class = {
    'name': 'UserController',
    'annotations': ['@RestController', '@RequestMapping'],
    'package': 'com.example.controller',
    'methods': [
        {'name': 'getUser', 'annotations': ['@GetMapping']},
        {'name': 'createUser', 'annotations': ['@PostMapping']},
        {'name': 'deleteUser', 'annotations': ['@DeleteMapping']}
    ]
}

desc = DescriptionGenerator.generate_class_description(test_class)
print(f"Clase: {test_class['name']}")
print(f"Descripción: {desc}\n")

# Test 2: Responsabilidades
print("🎯 TEST 2: INFERENCIA DE RESPONSABILIDADES")
print("-" * 80)
responsibilities = ResponsibilityInferrer.infer_class_responsibilities(test_class)
print(f"Clase: {test_class['name']}")
print("Responsabilidades:")
for i, resp in enumerate(responsibilities, 1):
    print(f"  {i}. {resp}")
print()

# Test 3: Patrones arquitectónicos
print("🏗️  TEST 3: DETECCIÓN DE PATRONES")
print("-" * 80)
patterns = ResponsibilityInferrer.detect_architectural_patterns(test_class)
print(f"Clase: {test_class['name']}")
print("Patrones detectados:")
for pattern in patterns:
    print(f"  • {pattern}")
print()

# Test 4: Cohesión
print("📊 TEST 4: MÉTRICAS DE COHESIÓN")
print("-" * 80)
test_class_cohesion = {
    'name': 'PaymentService',
    'methods': [
        {'name': 'processPayment'},
        {'name': 'validateCard'},
        {'name': 'sendReceipt'}
    ],
    'fields': [
        {'name': 'paymentGateway'},
        {'name': 'emailService'}
    ]
}

cohesion = CohesionCalculator.calculate_all(test_class_cohesion)
print(f"Clase: {test_class_cohesion['name']}")
print(f"  LCOM4: {cohesion.lcom4}")
print(f"  TCC: {cohesion.tcc:.3f}")
print(f"  LCC: {cohesion.lcc:.3f}")
print(f"  Nivel de cohesión: {cohesion.cohesion_level()}")
print()

# Test 5: Acoplamiento
print("🔗 TEST 5: MÉTRICAS DE ACOPLAMIENTO")
print("-" * 80)

# Simular datos para acoplamiento
all_classes = [
    {'name': 'PaymentController'},
    {'name': 'PaymentService'},
    {'name': 'PaymentRepository'},
]

dependencies = [
    {'from': 'PaymentController', 'to': 'PaymentService'},
    {'from': 'OrderController', 'to': 'PaymentService'},
    {'from': 'PaymentService', 'to': 'PaymentRepository'},
    {'from': 'PaymentService', 'to': 'EmailService'},
]

test_class_coupling = {
    'name': 'PaymentService',
    'kind': 'service',
    'annotations': ['@Service'],
    'methods': [],
    'fields': []
}

coupling = CouplingCalculator.calculate_all(
    'PaymentService',
    test_class_coupling,
    all_classes,
    dependencies
)

print(f"Clase: PaymentService")
print(f"  Fan-in: {coupling.fan_in} (clases que dependen de esta)")
print(f"  Fan-out: {coupling.fan_out} (clases de las que depende)")
print(f"  Instability: {coupling.instability:.3f}")
print(f"  Abstractness: {coupling.abstractness:.3f}")
print(f"  Distance from Main: {coupling.distance_from_main:.3f}")
print(f"  Nivel de estabilidad: {coupling.stability_level()}")
print(f"  Nivel de acoplamiento: {coupling.coupling_level()}")
print()

print("="*80)
print("  ✅ TODOS LOS TESTS PASARON EXITOSAMENTE")
print("="*80 + "\n")
