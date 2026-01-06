package ru.ash.hairdress_web.controller.webApp.client;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;

@Controller
@RequestMapping("/clients-handler")
public class ClientWebController {
    @GetMapping("/client-create-page")
    public String getCreateClientPage() {
        System.out.println("--> client-create-page");
        return "forward:/html/client-create.html";
    }

    @GetMapping("/client-list-page")
    public String getClientListPage() {
        System.out.println("--> client-list-page");
        return "forward:/html/client-list.html";
    }

    @GetMapping("/client-edit-page")
    public String getClientEditPage() {
        System.out.println("--> client-edit-page");
        return "forward:/html/client-edit.html";
    }
}