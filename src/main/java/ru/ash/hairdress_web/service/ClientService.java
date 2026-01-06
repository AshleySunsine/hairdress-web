package ru.ash.hairdress_web.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import ru.ash.hairdress_web.model.Client;
import ru.ash.hairdress_web.repository.ClientRepository;

import java.util.List;
import java.util.Optional;

@Service
public class ClientService {

    @Autowired
    private ClientRepository clientRepository;

    // Получить всех клиентов
    public List<Client> getAllClients() {
        return clientRepository.findAll();
    }

    public Page<Client> getClientsPage(Pageable pageable) {
        return clientRepository.findAllSortedByName(pageable);
    }

    // Получить клиента по ID
    public Optional<Client> getClientById(Long id) {
        return clientRepository.findById(id);
    }

    // Создать нового клиента
    public Client createClient(Client client) {
        return clientRepository.save(client);
    }

    // Обновить клиента
    public Client updateClient(Long id, Client clientDetails) {
        Client client = clientRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Client not found with id: " + id));

        client.setName(clientDetails.getName());
        client.setComment(clientDetails.getComment());
        client.setPhone(clientDetails.getPhone());
        client.setBirthDate(clientDetails.getBirthDate());
        client.setLastVisitDate(clientDetails.getLastVisitDate());

        return clientRepository.save(client);
    }

    // Удалить клиента
    public void deleteClient(Long id) {
        clientRepository.deleteById(id);
    }


    // Найти по comment
    public Optional<Client> findByComment(String comment) {
        return clientRepository.findByComment(comment);
    }

    // Найти по имени (частичное совпадение)
    public List<Client> findByName(String name) {
        return clientRepository.findByNameContainingIgnoreCase(name);
    }

    public long getTotalClients() {
        return clientRepository.count();
    }

    public int getTotalPages(int pageSize) {
        long total = getTotalClients();
        return (int) Math.ceil((double) total / pageSize);
    }

}
