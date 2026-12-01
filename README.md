# Financial Reconciliation API 📊

API REST construida con **Node.js** y **Express** diseñada para automatizar la auditoría y conciliación de lotes de transacciones financieras entre registros contables internos y extractos bancarios o pasarelas de pago.

## 🚀 Problema que resuelve
En operaciones financieras con alto volumen de transferencias, el cuadre manual en hojas de cálculo es lento y propenso a errores humanos. Este servicio procesa lotes en milisegundos con complejidad $O(n)$ mediante estructuras `Map` y `Set`, identificando:
* Transacciones conciliadas exitosamente.
* Discrepancias exactas de monto entre sistemas.
* Registros duplicados dentro de un mismo lote.
* Transacciones huérfanas (presentes en un sistema pero ausentes en el otro).
* Variación neta de volumen financiero.

## 🛠️ Tecnologías
* **Runtime:** Node.js (v18+)
* **Framework:** Express.js
* **Arquitectura:** RESTful API con procesamiento en memoria $O(n)$

## 📦 Instalación y Ejecución

```bash
# Clonar el repositorio
git clone [https://github.com/luis-martinez-dev/financial-reconciliation-api.git](https://github.com/luis-martinez-dev/financial-reconciliation-api.git)
cd financial-reconciliation-api

# Instalar dependencias
npm install

# Iniciar el servidor
npm start
