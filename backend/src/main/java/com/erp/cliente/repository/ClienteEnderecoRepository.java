package com.erp.cliente.repository;

import com.erp.cliente.domain.ClienteEndereco;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ClienteEnderecoRepository extends JpaRepository<ClienteEndereco, Long> {

  List<ClienteEndereco> findByClienteIdOrderByIdAsc(Long clienteId);

  Optional<ClienteEndereco> findByIdAndClienteId(Long id, Long clienteId);
}
