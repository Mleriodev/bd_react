<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type");
header("Access-Control-Allow-Methods: POST");
header("Content-Type: application/json; charset=UTF-8");

include "conexao.php";

$data = file_get_contents("php://input");
$input = json_decode($data, true);

$nome = $input['nome'] ?? '';
$tipo = $input['servico'] ?? ''; 
$local = $input['local'] ?? '';  
$contato = $input['contato'] ?? '';

if ($nome && $tipo && $local && $contato) {
    $sql = $pdo->prepare("INSERT INTO servicos (nome, tipo, localidade, contato) VALUES (?, ?, ?, ?)");
    $ok = $sql->execute([$nome, $tipo, $local, $contato]);

    echo json_encode(["sucesso" => "OK! Dados inseridos com sucesso."]);
} else {
    echo json_encode(["erro" => "Dados incompletos. Todos os campos são obrigatórios."]);
}
?>
