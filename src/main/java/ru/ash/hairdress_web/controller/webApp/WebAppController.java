package ru.ash.hairdress_web.controller.webApp;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.ResponseBody;

@Controller
public class WebAppController {

    @GetMapping("/")
    public String index() {
        //return "forward:html/client-list.html";
        return "forward:html/main.html";
    }

    @PostMapping("/api/data")
    @ResponseBody
    public String handleData(@RequestBody String data) {
        System.out.println("Получены данные из WebApp: " + data);
        return "{\"status\": \"success\", \"message\": \"Data received\"}";
    }

    @GetMapping("/health")
    @ResponseBody
    public String health() {
        return "OK";
    }
}