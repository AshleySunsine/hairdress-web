package ru.ash.hairdress_web.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import ru.ash.hairdress_web.model.Client;
import ru.ash.hairdress_web.service.ClientService;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/clients")
public class ClientController {

    @Autowired
    private ClientService clientService;

    // GET: Получить всех пользователей
    @GetMapping
    public ResponseEntity<List<Client>> getAllUsers() {
        return ResponseEntity.ok(clientService.getAllClients());
    }

    // GET: Получить пользователя по ID
    @GetMapping("/{id}")
    public ResponseEntity<Client> getUserById(@PathVariable Long id) {
        Optional<Client> user = clientService.getClientById(id);
        return user.map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // POST: Создать нового пользователя
    @PostMapping("/create")
    public ResponseEntity<Client> createUser(@RequestBody Client client) {
        System.out.println(client);
        Client createdClient = clientService.createClient(client);
        System.out.println(createdClient);
        return ResponseEntity.status(HttpStatus.CREATED).body(createdClient);
    }

    // PUT: Обновить пользователя
    @PutMapping("/{id}")
    public ResponseEntity<Client> updateUser(@PathVariable Long id, @RequestBody Client client) {
        System.out.println(client);
        try {
            Client updatedClient = clientService.updateClient(id, client);
            return ResponseEntity.ok(updatedClient);
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    // DELETE: Удалить пользователя
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteUser(@PathVariable Long id) {
        clientService.deleteClient(id);
        return ResponseEntity.noContent().build();
    }

    // GET: Поиск по comment
    @GetMapping("/search/comment")
    public ResponseEntity<Client> findBycomment(@RequestParam String comment) {
        Optional<Client> user = clientService.findByComment(comment);
        return user.map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // GET: Поиск по имени
    @GetMapping("/search/name")
    public ResponseEntity<List<Client>> findByName(@RequestParam String name) {
        return ResponseEntity.ok(clientService.findByName(name));
    }

    @GetMapping("/get-all")
    public ResponseEntity<Page<Client>> getClientsSortedByName(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "5") int size) {

        Pageable pageable = PageRequest.of(page, size);
        Page<Client> clientsPage = clientService.getClientsPage(pageable);

        return ResponseEntity.ok(clientsPage);
    }
}
