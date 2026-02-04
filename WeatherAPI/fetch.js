fetch("https://jsonplaceholder.typicode.com/albums/2")
  .then(response => response.json())
  .then(data => {
    console.log(data.title);
  });