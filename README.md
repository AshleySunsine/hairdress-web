для локальной разработки нужно организовать ssh туннель.
Для этого используем приложение localtunnel. 
Установка:
npm install -g localtunnel

Запуск:
lt --port 3000 --subdomain myappname   --где 3000 это порт который слушает наше приложение, 
myappname поддомен нашего приложения.
Если поддомен myappname свободен, ответ будет:
your url is: https://myappname.loca.lt


Этот адрес(https://myappname.loca.lt) и порт вписываем в application.properties:
webapp.url=https://myappname.loca.lt
server.port=3000 (порт может быть любым)
