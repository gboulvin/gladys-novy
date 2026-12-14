# Novy

Campanas Novy: velocidad, luz y temporizador por radiofrecuencia

Las campanas Novy se controlan con un mando de 433 MHz. Gladys no puede emitir RF: esta integración envía cada comando por su red local a un **puente RF** (por ejemplo un ESP32 con un emisor de 433 MHz) que reproduce el código Novy. Nada sale de su red doméstica.

## Instalación

1. En Gladys, abra **Integraciones** y después la tienda de integraciones externas.
2. Busque **Novy** y pulse **Instalar**.
3. Espere a que arranque el contenedor.

## Configuración

Introduzca la **URL del puente RF** (por ejemplo `http://192.168.1.50`), guarde y use **Probar el puente RF**. La integración envía `POST <url>/command` con el cuerpo JSON `{"device": "novy", "command": "..."}`, donde el comando es `light`, `speed_0` a `speed_4` o `timer`. Su puente debe traducirlos a códigos RF de Novy.

## Uso

Lance una búsqueda y añada el dispositivo **Novy cooker hood**: luz, velocidad (0 a 4) y botón de temporizador. El RF es unidireccional: la campana nunca informa de su estado, los valores mostrados son los últimos enviados por Gladys. El mando solo tiene un botón de luz (alternar): si se usa el mando físico, el estado mostrado puede desviarse.

## Escenas y paneles

- Disparadores: _Velocidad de la campana cambiada_ y _Temporizador de la campana iniciado_ (cuando el comando viene de Gladys).
- Acciones: _Ajustar velocidad_, _Ajustar luz_, _Iniciar temporizador_.
- Widget: _Campana Novy_ muestra velocidad y luz, con botones de luz, turbo, temporizador y apagado.

## Ayuda

¿Una pregunta o un problema? Pregunte en el [foro de la comunidad Gladys](https://community.gladysassistant.com) o abra un issue en el [repositorio de GitHub](https://github.com/gboulvin/gladys-novy/issues).
