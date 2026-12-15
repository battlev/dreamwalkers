class Dream {

    // radial colors
    static gradientMap() {
      return {
        'anger': {
        'fromColor': '#0056f5',
        'toColor': '#7fa711'
        },
        'apprehension': {
        'fromColor': '#e71352',
        'toColor': '#defdce'
        },
        'confusion': {
        'fromColor': '#3e37fb',
        'toColor': '#bcf7fb',
        },
        'happiness': {
        'fromColor': '#b0891c',
        'toColor': '#295dc7',
        },
        'sadness': {
        'fromColor': '#5A60CD',
        'toColor': '#3D9F8A'
        }
    }
    }

    constructor({id, 
        text, 
        wc, 
        date, 
        apprehension, 
        sadness, 
        confusion, 
        anger, 
        happiness,
        dominant, 
        unnamed_entities, 
        named_entities} = {}) {
        this.all_strengths = {
            "anger": anger,
            "sadness": sadness,
            "confusion": confusion,
            "apprehension": apprehension,
            "happiness": happiness
        }
        this.id = id;
        this.sentiment = dominant;
        this.strength = this.all_strengths[dominant];
        this.coherence = confusion;
        const [month, day, year] = date.split('/').map((d) => d.match(/\d+/) != null ? int(d): int(this.id)%12)
        this.date = new Date(1900+year, month-1, day);
        this.text = text;
        this.entities = named_entities.split(",").map(s => s.trim());

        this.fromColor = Dream.gradientMap()[dominant].fromColor;
        this.toColor = Dream.gradientMap()[dominant].toColor;
        this.r = map(confusion, 0, 1, 35, 40, true);
        this.speed = map(apprehension, 0, 1, .02, .07, true);
        this.fac = 0;
    }

    updateColorFactor() {
        let temp = this.fac + this.speed;
        if (temp >=1 || temp <= 0){
            this.speed *= -1;
        }
        this.fac = temp;
    }

    currentLerp() {
        let startColor = lerpColor(color(this.fromColor), color(this.toColor), this.fac);
        let endColor =  lerpColor(color(this.toColor), color(this.fromColor), this.fac);
        return {startColor, endColor}
    }


}