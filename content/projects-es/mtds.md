---
title: Brazo robótico MTDS
summary: Un brazo robótico de bajo costo para entrenamiento en cirugía laparoscópica por teleoperación, construido en torno a un centro remoto de movimiento fijado mecánicamente.
role: Software de control y simulación (proyecto de investigación universitario)
ownership: >-
  Construido en un equipo de tres sin reparto fijo de tareas. Mi foco fue el
  software de control y la simulación: la capa de movimiento en C++ (cinemática
  inversa y control en el espacio de la herramienta), la investigación sobre el
  centro remoto de movimiento, el simulador 3D en el navegador y la
  automatización de Fusion 360.
---

## Problema

Los entornos universitarios necesitan un brazo robótico de bajo costo y reproducible para entrenar cirugía laparoscópica por teleoperación. Las herramientas laparoscópicas pivotan alrededor de un punto fijo en la incisión, el centro remoto de movimiento (RCM). Nuestro primer plan era mantener ese punto por software. El diseño final lo mantiene de forma mecánica, con un doble paralelogramo.

## Restricciones

- Reutilizar el hardware que ya estaba comprado: motores paso a paso NEMA17, drivers DRV8825, una placa RAMPS 1.6, un Arduino Mega y dos placas ESP32.
- Un equipo de tres, con una formación enfocada sobre todo en software, que trabajó en un área de la ingeniería que no conocíamos bien.

## Decisiones

- **Comprobar antes de seguir.** Pusimos a prueba con cálculos la idea de mantener el punto fijo por software, y vimos que con ese brazo no alcanzaba.
- **Que el punto fijo lo dé la mecánica.** Pasamos a un doble paralelogramo: un juego de barras que, por su forma, hace que la herramienta gire siempre alrededor del mismo punto.
- **Quien opera solo piensa en la punta.** Mueve la punta del instrumento y el software calcula cómo mover cada articulación.
- **Piezas impresas en 3D y un resorte que ayuda.** Los soportes y los reductores se imprimen, y el resorte compensa parte del peso del brazo para que los motores no hagan toda la fuerza.
- **Un simulador en el navegador**, para que el equipo y el cliente puedan probar el brazo sin tener el hardware.

## Lo que hice yo

Construimos el brazo en un equipo de tres, sin un reparto fijo de tareas. Mi foco fue el software de control y la simulación: la capa de movimiento en C++, la investigación sobre el RCM, el simulador y la automatización de Fusion 360.

## Resultado

- Validé los cálculos de movimiento del primer brazo (la cinemática inversa) contra su modelo 3D, con pruebas automáticas.
- Cinco verificaciones numéricas mostraron que el primer plan no era posible en el brazo construido, así que cambiamos a tiempo al doble paralelogramo.
- El nuevo diseño cubre los cuatro movimientos que pide la laparoscopia: inclinar la herramienta en dos direcciones, hacerla entrar y salir, y girarla. En el modelo 3D, el punto fijo no se movió en ninguna de las seis posiciones probadas.
- El soporte del brazo está listo para imprimir y armar, con un manual de siete pasos.
- Construí un simulador en el navegador para operar el brazo sin hardware.

## Lo que cambiaría


- Investigamos antes de empezar, pero no lo suficiente. Haría una investigación previa más exhaustiva y definiría un modelo antes de comprar los componentes.
