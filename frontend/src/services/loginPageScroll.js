    const images = [
      "../components/images/sample_login_house.jpg",
      "../components/images/sample_login_house_2.jpg",
      "../components/images/sample_login_house_3.jpg"
    ];

    let currentImage = 0;

    const image1 = document.getElementById("image1");
    const image2 = document.getElementById("image2");

    let visibleImage = image1;
    let hiddenImage = image2;

    visibleImage.classList.add("active");

    setInterval(function() {
        currentImage++;

        if (currentImage >= images.length) {
            currentImage = 0;
        }

        hiddenImage.src = images[currentImage];

        hiddenImage.classList.add("active");

        visibleImage.classList.remove("active");

        let temp = visibleImage;
        visibleImage = hiddenImage;
        hiddenImage = temp;
    },
    4000);
