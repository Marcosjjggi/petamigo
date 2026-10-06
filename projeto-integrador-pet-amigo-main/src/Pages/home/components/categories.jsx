import React from "react";

function Categories({ selectedCategory, setSelectedCategory }) {
    const categoriesList = [
        { name: "Cães", value: "dog", img: "https://images.ctfassets.net/82d3r48zq721/1K8vpGLWrjGjEGKL9oaz0T/24337edc9ebfd260c36c749a04cac3c7/Senior_dog_with_grey_muzzle_and_tongue_out_resized.jpg?w=800&q=50" },
        { name: "Gatos", value: "cat", img: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSblKka3JFLeZdXwLE3MXGMAjfLBC1UyWx6lQ&s" },
        { name: "Aves", value: "aves", img: "https://minhacasapets.com.br/files/article/images.jpeg" },
        { name: "Peixes", value: "fish", img: "https://pics.craiyon.com/2023-05-30/fd34decf335a46e587cc560af9f6173b.webp" },
        { name: "Roedores", value: "rodent", img: "https://blog.terrazoo.com.br/wp-content/uploads/2022/09/HAMSTER-2.jpg" },
        { name: "Lagartos", value: "lizard", img: "https://www.petz.com.br/blog/wp-content/uploads/2023/08/Interna-1-dragao-de-komodo-ok.jpg" },
        { name: "Anfíbios", value: "amphibian", img: "https://hypescience.com/wp-content/uploads/2014/10/sapos-5.jpg" },
        { name: "Coelhos", value: "rabbit", img: "https://www.petz.com.br/blog/wp-content/uploads/2018/10/dente-de-coelho.jpg" },
        { name: "Quelônios", value: "turtle", img: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSTqBtiB6xlpDyC5UGJjlwpZmqOKwuLnEk2Kw&s" }
    ];

    const handleCategoryClick = (value) => {
        if (selectedCategory === value) {
            setSelectedCategory(null); // Reseta o filtro se clicar no mesmo
        } else {
            setSelectedCategory(value); // Filtra pela categoria
        }
    };

    return (
        <div className="categories-container">
            <h1>Categorias:</h1>
            <div className="category-list">
                {categoriesList.map((cat) => {
                    const isActive = selectedCategory === cat.value;
                    return (
                        <div 
                            key={cat.value} 
                            onClick={() => handleCategoryClick(cat.value)} 
                            className={`category-item ${isActive ? 'active' : ''}`}
                        >
                            <img src={cat.img} alt={cat.name} />
                            <h3 className="notranslate" translate="no">{cat.name}</h3>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

export default Categories;