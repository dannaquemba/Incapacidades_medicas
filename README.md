# Incapacidades_medicas
La empresa “Corporate Solutions” requiere desarrollar una plataforma web para administrar incapacidades médicas de sus empleados, permitiendo realizar seguimiento al estado de incapacidades, control de tiempos, historial administrativo y validaciones operativas.

Microservicios:
ms_auth: C:\xampp\htdocs\incapacidades\back\ms_auth>composer install
-S localhost:8001 -t public

ms_empleados: cd C:\xampp\htdocs\incapacidades\back\ms_empleados>composer install
php -S localhost:8002 -t public

ms_incapacidades: cd C:\xampp\htdocs\incapacidades\back\ms_incapacidades>composer install
php -S localhost:8003 -t public

ms_seguimiento: cd C:\xampp\htdocs\incapacidades\back\ms_seguimiento
php -S localhost:8004 -t public
