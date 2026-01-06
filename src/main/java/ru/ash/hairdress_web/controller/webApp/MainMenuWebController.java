package ru.ash.hairdress_web.controller.webApp;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;

@Controller
@RequestMapping("/main")
public class MainMenuWebController {
    @GetMapping("/clients-handler")
    public String getClientHandlerPage() {
        System.out.println("Вошли! clients-handler.html");
        return "forward:/html/clients-handler.html";
    }
}
