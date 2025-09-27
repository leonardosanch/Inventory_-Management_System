# Test Suite - Inventory Management System

Este directorio contiene todas las pruebas unitarias para el sistema de gestión de inventario.

## Estructura de Pruebas

```
app/test/
├── __init__.py              # Inicialización del paquete de pruebas
├── conftest.py              # Configuración y fixtures de pytest
├── test_auth.py             # Pruebas de autenticación
├── test_products.py         # Pruebas CRUD de productos
├── test_repositories.py     # Pruebas de repositorios
├── test_schemas.py          # Pruebas de validación de esquemas
└── README.md               # Este archivo
```

## Tipos de Pruebas

### 1. Pruebas de Autenticación (`test_auth.py`)
- ✅ Hashing y verificación de contraseñas
- ✅ Creación y validación de tokens JWT
- ✅ Servicios de autenticación (login, registro)
- ✅ Endpoints de autenticación (/register, /token)
- ✅ Acceso a endpoints protegidos

### 2. Pruebas de Productos (`test_products.py`)
- ✅ Servicios CRUD de productos
- ✅ Endpoints CRUD de productos
- ✅ Validación de datos de productos
- ✅ Paginación y filtros
- ✅ Autenticación requerida

### 3. Pruebas de Repositorios (`test_repositories.py`)
- ✅ Operaciones de base de datos
- ✅ Repository pattern
- ✅ Manejo de errores de BD

### 4. Pruebas de Esquemas (`test_schemas.py`)
- ✅ Validación de Pydantic
- ✅ Serialización/deserialización
- ✅ Campos requeridos y opcionales

## Ejecutar Pruebas

### Opción 1: Script de pruebas (Recomendado)
```bash
# Todas las pruebas
python run_tests.py

# Solo autenticación
python run_tests.py --type auth

# Solo productos
python run_tests.py --type products

# Solo repositorios
python run_tests.py --type repositories

# Solo esquemas
python run_tests.py --type schemas

# Modo verbose
python run_tests.py -v
```

### Opción 2: Pytest directamente
```bash
# Instalar dependencias primero
pip install pytest pytest-asyncio httpx

# Ejecutar todas las pruebas
pytest app/test/

# Ejecutar pruebas específicas
pytest app/test/test_auth.py
pytest app/test/test_products.py

# Con coverage
pip install pytest-cov
pytest app/test/ --cov=app --cov-report=term-missing
```

## Fixtures Disponibles

### Base de Datos
- `test_engine`: Motor de base de datos de prueba
- `test_db`: Sesión de base de datos de prueba
- `client`: Cliente de prueba FastAPI

### Datos de Prueba
- `test_user_data`: Datos de usuario para pruebas
- `test_product_data`: Datos de producto para pruebas
- `sample_user`: Usuario creado en BD
- `sample_product`: Producto creado en BD

### Autenticación
- `authenticated_user`: Headers con token JWT válido

## Configuración

### Base de Datos de Prueba
Las pruebas usan una base de datos SQLite temporal (`test.db`) que se crea y destruye automáticamente.

### Variables de Entorno
Las pruebas usan la configuración por defecto. No necesitas variables de entorno específicas.

## Cobertura de Pruebas

El test suite cubre:

- ✅ **Autenticación**: 100% endpoints y servicios
- ✅ **Productos CRUD**: 100% endpoints y servicios
- ✅ **Repository Pattern**: Todas las operaciones de BD
- ✅ **Validación**: Todos los esquemas Pydantic
- ✅ **Manejo de Errores**: Casos edge y errores
- ✅ **Seguridad**: Endpoints protegidos

## Agregar Nuevas Pruebas

1. Crear archivo `test_*.py` en este directorio
2. Importar fixtures necesarias desde `conftest.py`
3. Usar las clases `Test*` para organizar pruebas relacionadas
4. Seguir el patrón Arrange-Act-Assert

### Ejemplo:
```python
class TestNewFeature:
    def test_new_functionality(self, client, authenticated_user):
        # Arrange
        test_data = {"key": "value"}

        # Act
        response = client.post("/api/v1/new-endpoint",
                              json=test_data,
                              headers=authenticated_user)

        # Assert
        assert response.status_code == 201
        assert response.json()["key"] == "value"
```