
const form = document.getElementById("formProblema");
const listaProblemas = document.getElementById("listaProblemas");

let db;

const request = indexedDB.open("BancoProblemas", 1);

request.onupgradeneeded = function(event) {
  db = event.target.result;

  if (!db.objectStoreNames.contains("problemas")) {
    db.createObjectStore("problemas", {
      keyPath: "id",
      autoIncrement: true
    });
  }
};

request.onsuccess = function(event) {
  db = event.target.result;
  mostrarProblemas();
};

request.onerror = function() {
  alert("Erro ao abrir o banco de dados.");
};

form.addEventListener("submit", function(event) {
  event.preventDefault();

  const descricao = document.getElementById("descricao").value.trim();
  const endereco = document.getElementById("endereco").value.trim();
  const imagemInput = document.getElementById("imagem");

  const arquivoImagem = imagemInput.files[0];

  if (!descricao || !endereco) {
    alert("Preencha todos os campos.");
    return;
  }

  if (arquivoImagem) {

    if (arquivoImagem.size > 4 * 1024 * 1024) {
      alert("A imagem deve ter no máximo 4MB.");
      return;
    }

    const leitor = new FileReader();

    leitor.onload = function() {

      salvarProblema({
        descricao,
        endereco,
        imagem: leitor.result,
        data: new Date().toLocaleString("pt-BR")
      });

    };

    leitor.readAsDataURL(arquivoImagem);

  } else {

    salvarProblema({
      descricao,
      endereco,
      imagem: null,
      data: new Date().toLocaleString("pt-BR")
    });

  }
});

function salvarProblema(problema) {

  const transaction = db.transaction(["problemas"], "readwrite");

  const store = transaction.objectStore("problemas");

  store.add(problema);

  transaction.oncomplete = function() {
    form.reset();
    mostrarProblemas();
  };
}

function mostrarProblemas() {

  listaProblemas.innerHTML = "";

  const transaction = db.transaction(["problemas"], "readonly");

  const store = transaction.objectStore("problemas");

  const request = store.getAll();

  request.onsuccess = function() {

    const problemas = request.result;

    if (problemas.length === 0) {
      listaProblemas.innerHTML = "<p>Nenhuma ocorrência registrada.</p>";
      return;
    }

    problemas.reverse();

    problemas.forEach(function(problema) {

      const div = document.createElement("div");

      div.classList.add("ocorrencia");

      div.innerHTML = `
        <h3>Problema registrado</h3>

        <p><strong>Descrição:</strong> ${problema.descricao}</p>

        <p><strong>Endereço:</strong> ${problema.endereco}</p>

        <p><strong>Data:</strong> ${problema.data}</p>

        ${
          problema.imagem
          ? `<img src="${problema.imagem}" alt="Imagem">`
          : ""
        }

        <button class="btn-excluir" onclick="excluirProblema(${problema.id})">Excluir</button>
      `;

      listaProblemas.appendChild(div);

    });

  };

}

function excluirProblema(id) {

  const transaction = db.transaction(["problemas"], "readwrite");

  const store = transaction.objectStore("problemas");

  store.delete(id);

  transaction.oncomplete = function() {
    mostrarProblemas();
  };

}