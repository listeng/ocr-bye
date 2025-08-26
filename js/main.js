function textToImg() {

    let rowWordNum = document.getElementById("word_num").value
    if (rowWordNum < 10) {
        rowWordNum = 10
    }
    if (rowWordNum > 40) {
        rowWordNum = 40
    }
    let wordSizeMin = parseInt(document.getElementById("word_size_min").value)
    let wordSizeMax = parseInt(document.getElementById("word_size_max").value)
    if (wordSizeMin <= 0) {
        wordSizeMin = 10
    }
    if (wordSizeMax <= 0) {
        wordSizeMax = 20
    }
    // 确保最小值不大于最大值
    if (wordSizeMin > wordSizeMax) {
        let temp = wordSizeMin
        wordSizeMin = wordSizeMax
        wordSizeMax = temp
    }

    // let imgSizeX = document.getElementById("img_size_x").value
    // let imgSizeY = document.getElementById("img_size_y").value

    let wordRotateMin = parseInt(document.getElementById("rotate_min").value)
    let wordRotateMax = parseInt(document.getElementById("rotate_max").value)
    console.log("角度范围：", wordRotateMin, wordRotateMax)

    let line_nums = document.getElementById("line_nums").value

    // 找到文本框内容
    let text = document.getElementById("txt_content").value
    text = text.trim()
    let words = text.split("")

    // 找到 预转换的内容
    let toImgElement = document.getElementById("toimg")
    toImgElement.innerHTML = ""
    toImgElement.removeAttribute("hidden")




    //创建子节点
    let tb = document.createElement("table")

    // 这么多字总共需要多少行
    let rows = words.length / rowWordNum
    let wordIndex;
    for (let i = 0; i < rows; i++) {
        let tr = document.createElement("tr")
        for (let j = 0; j < rowWordNum; j++) {
            wordIndex = i * rowWordNum + j
            // console.log(wordIndex, words[j])
            let td = document.createElement("td")
            let innerDiv = document.createElement("div")
            innerDiv.innerText = words[wordIndex] ? words[wordIndex] : " "
            // 字體旋轉
            let rotateAngle = random(wordRotateMin, wordRotateMax)
            // 字體大小 - 在最小和最大字体之间随机
            tmpWordSize = random(wordSizeMin, wordSizeMax)
            // Y坐标随机偏移 - 0到0.5个行高的随机值
            let lineHeight = tmpWordSize * 1.2 // 通常行高是字体大小的1.2倍
            let yOffset = Math.random() * (lineHeight * 0.5) // 0到0.5个行高的随机偏移
            
            // 应用所有变换：先Y轴偏移，再旋转（避免旋转影响Y偏移产生X偏移）
            innerDiv.setAttribute("style", "transform: translateY(" + yOffset + "px) rotate(" + rotateAngle + "deg); font-size: " + tmpWordSize + "px;")


            td.appendChild(innerDiv)
            tr.appendChild(td)
        }
        // words.forEach(function (_, i) {
        //     // 这里可以对单个字进行处理，考虑改颜色，转圈
        // })
        tb.appendChild(tr)
    }

    toImgElement.appendChild(tb)

    // 設置圖片大小 - 优化计算逻辑
    // 考虑字符宽度：中文字符通常是正方形，宽度约等于字体大小
    // 考虑旋转：最大旋转角度下可能需要的额外空间
    let maxRotateAngle = Math.max(Math.abs(wordRotateMin), Math.abs(wordRotateMax))
    let rotationFactor = Math.max(1.0, Math.sin(maxRotateAngle * Math.PI / 180) + Math.cos(maxRotateAngle * Math.PI / 180))
    
    // 字符平均宽度（考虑字体大小范围的平均值）
    let avgWordSize = (wordSizeMin + wordSizeMax) / 2
    let charWidth = avgWordSize * 1.2 // 中文字符宽度略大于字体大小
    
    // 宽度计算：字符宽度 * 字符数 * 旋转系数 + 边距
    let padding = Math.max(wordSizeMax * 0.5, 20) // 最小20px边距
    imgSizeX = Math.ceil(rowWordNum * charWidth * rotationFactor + padding * 2)
    
    // 高度计算：行高 * 行数 * 旋转系数 + 边距 + Y轴随机偏移补偿
    let lineHeight = wordSizeMax * 1.5 // 行高设为最大字体的1.5倍
    let yOffsetCompensation = lineHeight * 0.5 // Y轴随机偏移的补偿
    imgSizeY = Math.ceil(rows * lineHeight * rotationFactor + yOffsetCompensation + padding * 2)
    
    toImgElement.setAttribute("style", "width: " + imgSizeX + "px !important;height: " + imgSizeY + "px !important;")

    // 添加橫格綫
    if (document.getElementById("underline").checked){
        const trList = document.querySelectorAll('tr');
        trList.forEach(tr => {
            tr.style.borderBottom = '1px solid #000000';
        });
    }

    // html 转换 canvas，canvas转换图片
    html2canvas(document.getElementById("toimg")).then(function (canvas) {
        let img = document.getElementById("img-base64");
        for(let i = 0; i < line_nums; i++) {
            // 绘制干扰线
            drawline(canvas, canvas.getContext("2d"))
        }
        img.src = canvas.toDataURL("image/png");
    })
    toImgElement.setAttribute("hidden", true)


}

// 生成随机数
function random(min, max) {
    return Math.round(Math.random() * (max - min)) + min;
}

// 绘制干扰线
function drawline(canvas, context) {
    //若省略beginPath，则每点击一次验证码会累积干扰线的条数
    context.beginPath();
    
    // 随机线条粗细（1-4像素）
    context.lineWidth = Math.random() * 3 + 1;
    
    // 随机颜色和透明度，使干扰线更自然
    const colors = ['#275DB3', '#B32727', '#27B327', '#B3B327', '#B327B3', '#27B3B3', '#666666', '#333333'];
    const randomColor = colors[Math.floor(Math.random() * colors.length)];
    const opacity = Math.random() * 0.6 + 0.3; // 透明度在0.3-0.9之间
    context.strokeStyle = randomColor + Math.floor(opacity * 255).toString(16).padStart(2, '0');
    
    // 改进线条生成逻辑，确保线条有足够长度且分布合理
    let startX, startY, endX, endY;
    
    // 随机选择线条类型：水平偏向、垂直偏向或对角线
    const lineType = Math.random();
    
    if (lineType < 0.4) {
        // 水平偏向的线条（穿越多个字符）
        startX = Math.random() * canvas.width * 0.2; // 从左侧20%开始
        startY = Math.random() * canvas.height;
        endX = canvas.width * 0.8 + Math.random() * canvas.width * 0.2; // 到右侧80%-100%
        endY = startY + (Math.random() - 0.5) * canvas.height * 0.3; // Y轴偏移不超过30%
    } else if (lineType < 0.7) {
        // 垂直偏向的线条
        startX = Math.random() * canvas.width;
        startY = Math.random() * canvas.height * 0.2; // 从上部20%开始
        endX = startX + (Math.random() - 0.5) * canvas.width * 0.3; // X轴偏移不超过30%
        endY = canvas.height * 0.8 + Math.random() * canvas.height * 0.2; // 到下部80%-100%
    } else {
        // 对角线（确保足够长）
        const minLength = Math.min(canvas.width, canvas.height) * 0.3; // 最小长度为画布较小边的30%
        startX = Math.random() * canvas.width;
        startY = Math.random() * canvas.height;
        
        // 计算一个确保足够长度的终点
        const angle = Math.random() * Math.PI * 2;
        const length = minLength + Math.random() * minLength; // 长度在30%-60%之间
        endX = Math.max(0, Math.min(canvas.width, startX + Math.cos(angle) * length));
        endY = Math.max(0, Math.min(canvas.height, startY + Math.sin(angle) * length));
    }
    
    context.moveTo(startX, startY);
    context.lineTo(endX, endY);
    context.stroke();
}