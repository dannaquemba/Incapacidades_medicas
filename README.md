# Incapacidades_medicas
La empresa “Corporate Solutions” requiere desarrollar una plataforma web para administrar incapacidades médicas de sus empleados, permitiendo realizar seguimiento al estado de incapacidades, control de tiempos, historial administrativo y validaciones operativas.

Microservicios:
ms_auth:cd C:\xampp\htdocs\incapacidades_medicas\back\ms_auth
php -S localhost:8001 -t public

ms_empleados: cd C:\xampp\htdocs\incapacidades_medicas\back\ms_empleados
php -S localhost:8002 -t public

ms_incapacidades: cd C:\xampp\htdocs\incapacidades_medicas\back\ms_incapacidades
php -S localhost:8003 -t public

ms_seguimiento: cd C:\xampp\htdocs\incapacidades_medicas\back\ms_seguimiento
php -S localhost:8004 -t public

Pagina: http://localhost/incapacidades/front/app_incapacidades/index.html
USUARIOS: admin contraseña:admin123
gestionhumana contraseña:gh123