package ru.ash.hairdress_web.repository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import ru.ash.hairdress_web.model.Client;

import java.util.List;
import java.util.Optional;

@Repository
public interface ClientRepository extends JpaRepository<Client, Long> {
    @Query("SELECT c FROM Client c ORDER BY c.id ASC")
    Page<Client> findAllSortedByName(Pageable pageable);
    Optional<Client> findByComment(String comment);
    List<Client> findByNameContainingIgnoreCase(String name);
}