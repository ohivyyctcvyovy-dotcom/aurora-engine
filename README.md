# Aurora Studio — Estúdio Procedural 2D/3D

Aplicação web de criação procedural construída com JavaScript e Three.js. O projeto não usa IA generativa nem exige chave de API.

## Recursos disponíveis nesta primeira versão
- Visualizador 3D com órbita, zoom, grade, luz e sombras.
- Construtor local por palavras-chave para criar personagens e objetos-base.
- Personagem procedural articulado com movimentos demonstrativos: parado, andar, correr e pular.
- Biblioteca inicial de objetos: relíquia decorativa, baú, árvore, rocha, cubo, esfera, cilindro, cone e anel.
- Cenário procedural de ilha com vegetação e rochas.
- Texturas procedurais em canvas: granulado, madeira, pedra e tecido.
- Editor 2D para sprites simples e exportação PNG.
- Exportação de modelos 3D em GLB e OBJ.
- Interface responsiva para celular e desktop.

## Tecnologias
- JavaScript ES Modules
- Three.js 0.160
- WebGL
- Canvas 2D
- GitHub Pages

## Publicação
O workflow em `.github/workflows/pages.yml` publica os arquivos do projeto no GitHub Pages a cada push na branch `main`.

## Limitações conhecidas
- O construtor por texto é um interpretador local de palavras-chave, não uma IA e não entende descrições arbitrárias.
- O rig e os movimentos são uma base procedural demonstrativa; a exportação GLB atual não exporta os clips de animação.
- O gerador de personagem usa peças geométricas articuladas. Escultura orgânica, topologia avançada, UVs completos e retopologia ainda precisam ser desenvolvidos.
- Texturas são geradas proceduralmente no navegador. O sistema de aplicação de material é uma primeira versão.
- O editor 2D cria sprites geométricos simples, não ilustrações complexas.

## Uso
Abra o site, escolha uma categoria na barra lateral, configure os parâmetros e gere seu conteúdo. Exporte o modelo quando estiver pronto.
